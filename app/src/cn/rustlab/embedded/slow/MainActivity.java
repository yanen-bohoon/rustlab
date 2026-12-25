package cn.rustlab.embedded.slow;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

public class MainActivity extends Activity {
    private WebView web;
    private static final String START = "file:///android_asset/index.html";
    @Override public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().setStatusBarColor(Color.rgb(11,22,33));
        getWindow().setNavigationBarColor(Color.rgb(14,28,40));
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(11,22,33));
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(true);
        s.setAllowContentAccess(false);
        s.setAllowFileAccessFromFileURLs(false);
        s.setAllowUniversalAccessFromFileURLs(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setBlockNetworkLoads(true);
        s.setSupportZoom(false);
        web.setWebChromeClient(new WebChromeClient());
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                String u = request.getUrl().toString();
                if (u.startsWith("file:///android_asset/")) return false;
                openAllowed(u);
                return true;
            }
        });
        web.addJavascriptInterface(new LocalBridge(), "RustLabNative");
        setContentView(web);
        web.loadUrl(START);
    }
    private void openAllowed(String address) {
        try {
            Uri u = Uri.parse(address);
            if (!"https".equals(u.getScheme()) || u.getHost()==null) return;
            String host = u.getHost();
            if (!host.equals("doc.rust-lang.org") &&
                !host.equals("docs.rust-embedded.org") &&
                !host.equals("embassy.dev") &&
                !host.equals("play.rust-lang.org")) return;
            Intent i = new Intent(Intent.ACTION_VIEW,u);
            startActivity(i);
        } catch (Exception e) {
            Toast.makeText(this,"没有可用的外部浏览器",Toast.LENGTH_SHORT).show();
        }
    }
    private final class LocalBridge {
        @JavascriptInterface public void copy(final String text) {
            if (text==null || text.length()>100000) return;
            runOnUiThread(() -> {
                ClipboardManager c = (ClipboardManager)getSystemService(Context.CLIPBOARD_SERVICE);
                if(c!=null)c.setPrimaryClip(ClipData.newPlainText("RustLab", text));
            });
        }
        @JavascriptInterface public void open(final String address) {
            if(address!=null && address.length()<2048) runOnUiThread(() -> openAllowed(address));
        }
    }
    @Override public void onBackPressed() {
        if(web==null){super.onBackPressed();return;}
        web.evaluateJavascript("typeof window.appBack==='function'?window.appBack():false", value -> {
            if("false".equals(value)) new AlertDialog.Builder(this)
                .setTitle("退出 RustLab？").setMessage("学习记录已经保存在本机。")
                .setNegativeButton("继续学习",null).setPositiveButton("退出",(d,w)->finish()).show();
        });
    }
    @Override protected void onDestroy() {
        if(web!=null){web.removeJavascriptInterface("RustLabNative");web.stopLoading();web.destroy();web=null;}
        super.onDestroy();
    }
}
