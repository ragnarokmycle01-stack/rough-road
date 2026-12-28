package com.ragnarokmycle01.roughroad;
import android.app.Activity;
import android.os.Bundle;
import android.view.View;
import android.webkit.*;
import android.net.Uri;
import java.io.*;
import java.util.*;

public final class GameActivity extends Activity {
 private WebView game;
 private static final String HOST="appassets.androidplatform.net";
 private static String mime(String p){
  if(p.endsWith(".js"))return "application/javascript";
  if(p.endsWith(".css"))return "text/css";
  if(p.endsWith(".html"))return "text/html";
  if(p.endsWith(".glb"))return "model/gltf-binary";
  if(p.endsWith(".avif"))return "image/avif";
  if(p.endsWith(".webp"))return "image/webp";
  if(p.endsWith(".woff2"))return "font/woff2";
  if(p.endsWith(".svg"))return "image/svg+xml";
  if(p.endsWith(".webmanifest"))return "application/manifest+json";
  if(p.endsWith(".png"))return "image/png";
  return "application/octet-stream";
 }
 private void immersive(){getWindow().getDecorView().setSystemUiVisibility(5894);}
 public void onWindowFocusChanged(boolean focus){super.onWindowFocusChanged(focus);if(focus)immersive();}
 public void onCreate(Bundle state){
  super.onCreate(state);
  game=new WebView(this);setContentView(game);immersive();
  WebSettings prefs=game.getSettings();
  prefs.setJavaScriptEnabled(true);prefs.setDomStorageEnabled(true);
  prefs.setAllowFileAccess(false);prefs.setAllowContentAccess(false);
  prefs.setMediaPlaybackRequiresUserGesture(false);
  game.setWebChromeClient(new WebChromeClient());
  game.setWebViewClient(new WebViewClient(){
   public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest request){
    Uri u=request.getUrl();return !HOST.equals(u.getHost())||!"https".equals(u.getScheme());
   }
   public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest request){
    Uri u=request.getUrl();
    String p=u.getPath();
    if(HOST.equals(u.getHost())&&"https".equals(u.getScheme())&&p!=null&&p.startsWith("/")&&!p.contains("..")){
     p=p.equals("/")?"index.html":p.substring(1);
     try{return new WebResourceResponse(mime(p),null,getAssets().open(p));}catch(IOException ignored){}
    }
    return new WebResourceResponse("text/plain","UTF-8",404,"Missing",Collections.emptyMap(),new ByteArrayInputStream(new byte[0]));
   }
  });
  game.loadUrl("https://"+HOST+"/index.html");
 }
 protected void onPause(){game.evaluateJavascript("window.dispatchEvent(new Event('blur'))",null);game.onPause();super.onPause();}
 protected void onResume(){super.onResume();game.onResume();}
 protected void onDestroy(){game.destroy();super.onDestroy();}
}
