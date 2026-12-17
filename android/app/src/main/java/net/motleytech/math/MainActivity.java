package net.motleytech.math;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.app.ActivityManager;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.print.PrintAttributes;
import android.print.PrintManager;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebBackForwardList;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;
import android.window.OnBackInvokedDispatcher;
import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

/** Shows the practice site full screen and nothing else: no address bar, no tabs, no other sites. */
public class MainActivity extends Activity {
    private static final String HOME = BuildConfig.HOME_URL;

    /** Runs on every page load: routes window.print() and clipboard writes through the app (WebView supports neither). */
    private static final String BRIDGE_JS =
            "(function(){if(window.__mathApp)return;window.__mathApp=1;"
                    + "window.print=function(){AndroidApp.print(document.title||'Math practice')};"
                    + "var c={writeText:function(t){AndroidApp.copy(String(t));return Promise.resolve()}};"
                    + "try{Object.defineProperty(navigator,'clipboard',{value:c,configurable:true})}catch(e){}"
                    + "})();";

    private static final String OFFLINE_HTML =
            "<html><body style='background:#12141c;color:#e8eaf2;font-family:sans-serif;display:flex;"
                    + "flex-direction:column;align-items:center;justify-content:center;height:90vh;margin:0'>"
                    + "<p style='font-size:20px'>Can't reach the practice site. Check the Wi-Fi.</p>"
                    + "<button onclick='AndroidApp.reload()' style='font-size:20px;padding:12px 28px;border-radius:12px;"
                    + "border:0;background:#8b84ff;color:#12141c'>Try again</button></body></html>";

    private static final int REQ_OPEN = 1;
    private static final int REQ_SAVE = 2;

    private WebView web;
    /** The page's file input waiting for the picker (profile import). */
    private ValueCallback<Uri[]> pendingChooser;
    /** Text waiting for the user to pick where to save it (profile export). */
    private String pendingSave;

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(Color.parseColor("#12141C"));
        web = new WebView(this);
        root.addView(web, new FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));
        setContentView(root);
        keepClearOfKeyboard(root);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setSupportMultipleWindows(false);
        s.setJavaScriptCanOpenWindowsAutomatically(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setBuiltInZoomControls(false);
        s.setUserAgentString(s.getUserAgentString() + " MathPracticeApp/1");

        web.addJavascriptInterface(new Bridge(), "AndroidApp");
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (pendingChooser != null) pendingChooser.onReceiveValue(null);
                pendingChooser = callback;
                // Downloaded .json files often have no JSON MIME type, so don't filter by type.
                Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
                try {
                    startActivityForResult(i, REQ_OPEN);
                } catch (ActivityNotFoundException e) {
                    pendingChooser = null;
                    return false;
                }
                return true;
            }
        });
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                if (isAllowed(request.getUrl())) return false;
                Toast.makeText(MainActivity.this, "Only the practice app can be opened here.", Toast.LENGTH_SHORT).show();
                return true;
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                view.evaluateJavascript(BRIDGE_JS, null);
            }

            @Override
            public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                if (request.isForMainFrame()) view.loadDataWithBaseURL(null, OFFLINE_HTML, "text/html", "utf-8", null);
            }
        });

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::goBack);
        }

        if (savedInstanceState == null || web.restoreState(savedInstanceState) == null) web.loadUrl(HOME);
        hideSystemBars();
        pinApp();
    }

    /** Only pages of the practice app itself: same site and port as HOME, under its path. */
    private static boolean isAllowed(Uri u) {
        Uri home = Uri.parse(HOME);
        String path = u.getPath() == null ? "" : u.getPath();
        String homePath = home.getPath() == null ? "/" : home.getPath();
        return home.getHost() != null && home.getHost().equals(u.getHost()) && home.getPort() == u.getPort()
                && (path.startsWith(homePath) || (path + "/").equals(homePath));
    }

    /** Asks Android to pin the app (screen pinning) so the other apps can't be opened until a parent unpins it. */
    private void pinApp() {
        ActivityManager am = (ActivityManager) getSystemService(Context.ACTIVITY_SERVICE);
        if (am.getLockTaskModeState() == ActivityManager.LOCK_TASK_MODE_NONE) {
            try {
                startLockTask();
            } catch (RuntimeException ignored) {
                // Pinning unavailable on this device; the app still works without it.
            }
        }
    }

    /** Back steps through the app's own pages only (never to the offline screen or a blank page). */
    private void goBack() {
        WebBackForwardList list = web.copyBackForwardList();
        int i = list.getCurrentIndex() - 1;
        if (i >= 0 && isAllowed(Uri.parse(list.getItemAtIndex(i).getUrl()))) web.goBack();
    }

    @SuppressWarnings("deprecation")
    @Override
    public void onBackPressed() {
        goBack();
    }

    private void keepClearOfKeyboard(View root) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.R) return;
        root.setOnApplyWindowInsetsListener((v, insets) -> {
            v.setPadding(0, 0, 0, insets.getInsets(WindowInsets.Type.ime()).bottom);
            return insets;
        });
    }

    @SuppressWarnings("deprecation")
    private void hideSystemBars() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            getWindow().setDecorFitsSystemWindows(false);
            WindowInsetsController c = getWindow().getInsetsController();
            if (c != null) {
                c.hide(WindowInsets.Type.systemBars());
                c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            }
        } else {
            getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                    | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                    | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                    | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        }
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) hideSystemBars();
    }

    @SuppressWarnings("deprecation")
    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        Uri uri = resultCode == RESULT_OK && data != null ? data.getData() : null;
        if (requestCode == REQ_OPEN && pendingChooser != null) {
            pendingChooser.onReceiveValue(uri == null ? null : new Uri[] {uri});
            pendingChooser = null;
        } else if (requestCode == REQ_SAVE && pendingSave != null) {
            if (uri != null) {
                try (OutputStream out = getContentResolver().openOutputStream(uri, "wt")) {
                    if (out == null) throw new IOException("no output stream");
                    out.write(pendingSave.getBytes(StandardCharsets.UTF_8));
                    Toast.makeText(this, "Saved", Toast.LENGTH_SHORT).show();
                } catch (IOException e) {
                    Toast.makeText(this, "Couldn't save the file.", Toast.LENGTH_LONG).show();
                }
            }
            pendingSave = null;
        }
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        web.saveState(out);
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
    }

    @Override
    protected void onPause() {
        web.onPause();
        super.onPause();
    }

    private class Bridge {
        @JavascriptInterface
        public void print(String title) {
            runOnUiThread(() -> {
                PrintManager pm = (PrintManager) getSystemService(Context.PRINT_SERVICE);
                PrintAttributes attrs = new PrintAttributes.Builder().setMediaSize(PrintAttributes.MediaSize.NA_LETTER).build();
                pm.print(title, web.createPrintDocumentAdapter(title), attrs);
            });
        }

        @JavascriptInterface
        public void copy(String text) {
            runOnUiThread(() -> {
                ClipboardManager cm = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
                cm.setPrimaryClip(ClipData.newPlainText("Problem link", text));
                if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) {
                    Toast.makeText(MainActivity.this, "Link copied", Toast.LENGTH_SHORT).show();
                }
            });
        }

        /** Lets the user pick where to save a file (WebView can't download the page's generated files itself). */
        @SuppressWarnings("deprecation")
        @JavascriptInterface
        public void saveFile(String name, String text) {
            runOnUiThread(() -> {
                pendingSave = text;
                Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                        .setType("application/json").putExtra(Intent.EXTRA_TITLE, name);
                try {
                    startActivityForResult(i, REQ_SAVE);
                } catch (ActivityNotFoundException e) {
                    pendingSave = null;
                    Toast.makeText(MainActivity.this, "Saving files isn't available on this device.", Toast.LENGTH_LONG).show();
                }
            });
        }

        @JavascriptInterface
        public void reload() {
            runOnUiThread(() -> web.loadUrl(HOME));
        }
    }
}
