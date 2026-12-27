package fr.atoutmath.banc;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Intent;
import android.database.Cursor;
import android.net.Uri;
import android.os.Bundle;
import android.os.Parcelable;
import android.provider.OpenableColumns;
import android.util.Base64;
import android.view.KeyEvent;
import android.view.View;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import org.json.JSONObject;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.io.RandomAccessFile;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * LE BANC D'ESSAI SUR LA LISEUSE — la page de banc/, telle quelle, dans une fenêtre d'Android.
 *
 * Rémy : « une petit appli à part (et aussi apk) […] (j'ai une liseuse android) ». Tout ce qui se voit est écrit une seule fois, dans banc/ ;
 * il n'y a ici que ce qu'une page ne sait pas faire seule : ranger de gros fichiers, dessiner un PDF vite, partager.
 *
 * LA PAGE CROIT PARLER À UN SITE (https://banc.atoutmath) QUI N'EXISTE PAS : c'est `servir` qui répond, depuis l'application. Une page ouverte
 * comme un fichier n'aurait ni modules, ni mémoire sûre. Et comme la permission Internet n'est pas demandée, aucune autre adresse ne répond.
 */
public class Activite extends Activity {
    static final String SITE = "https://banc.atoutmath/", RACINE = SITE + "banc/";
    private static final int CHOISIR = 1, ENREGISTRER = 2;
    private WebView vue;
    private Livres livres;
    private final ExecutorService fil = Executors.newSingleThreadExecutor();
    private volatile boolean lecture = false, pret = false;
    private final List<Uri> attendent = new ArrayList<>();
    private File sortie;
    private OutputStream ecrit;

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    @Override protected void onCreate(Bundle b) {
        super.onCreate(b); livres = new Livres(getFilesDir()); vue = new WebView(this); setContentView(vue);
        WebSettings r = vue.getSettings(); r.setJavaScriptEnabled(true); r.setDomStorageEnabled(true); r.setDatabaseEnabled(true); r.setAllowFileAccess(false); r.setAllowContentAccess(false); r.setSupportZoom(false); r.setTextZoom(100); r.setCacheMode(WebSettings.LOAD_DEFAULT);
        vue.setOverScrollMode(View.OVER_SCROLL_NEVER); vue.setBackgroundColor(0xFFFFFFFF); vue.addJavascriptInterface(new Pont(), "Pont");
        if ((getApplicationInfo().flags & android.content.pm.ApplicationInfo.FLAG_DEBUGGABLE) != 0) WebView.setWebContentsDebuggingEnabled(true);
        vue.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest q) { return servir(q); }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest q) { return !q.getUrl().toString().startsWith(RACINE); }
        });
        recevoir(getIntent()); vue.loadUrl(RACINE + "index.html");
    }

    /* ---------------------------------------------------------------- répondre à la page */
    private static WebResourceResponse reponse(int code, String mime, InputStream corps, long duree) {
        Map<String, String> t = new HashMap<>(); t.put("Cache-Control", duree > 0 ? "max-age=" + duree : "no-store"); t.put("X-Content-Type-Options", "nosniff");
        boolean texte = mime.startsWith("text/") || mime.contains("javascript") || mime.contains("json"); return new WebResourceResponse(mime, texte ? "utf-8" : null, code, code == 200 ? "OK" : "Absent", t, corps);
    }

    private static WebResourceResponse absent() { return reponse(404, "text/plain", new ByteArrayInputStream(new byte[0]), 0); }

    private static String mime(String n) { return n.endsWith(".html") ? "text/html" : n.endsWith(".js") ? "text/javascript" : n.endsWith(".css") ? "text/css" : n.endsWith(".png") ? "image/png" : n.endsWith(".woff2") ? "font/woff2" : n.endsWith(".ttf") ? "font/ttf" : n.endsWith(".webmanifest") ? "application/manifest+json" : "application/octet-stream"; }

    private WebResourceResponse servir(WebResourceRequest q) {
        Uri u = q.getUrl(); List<String> p = u.getPathSegments(); if (!u.toString().startsWith(SITE) || p.isEmpty()) return absent();
        try {
            // « page/<livre>/<numéro>?w=… » et « fichier/<livre> » sont demandés par une page rangée dans banc/ : leur adresse commence donc par là.
            if (p.size() == 4 && p.get(1).equals("page")) { String w = u.getQueryParameter("w"); return reponse(200, "image/jpeg", new ByteArrayInputStream(livres.page(p.get(2), Integer.parseInt(p.get(3)), w == null ? 1000 : Integer.parseInt(w))), 0); }
            if (p.size() == 3 && p.get(1).equals("fichier")) { File f = livres.fichier(p.get(2)); if (f == null || !f.exists()) return absent(); String k = u.getQueryParameter("queue"); return reponse(200, "application/octet-stream", k == null ? new FileInputStream(f) : new ByteArrayInputStream(queue(f, Integer.parseInt(k))), 0); }
            String chemin = u.getPath().substring(1); if (chemin.contains("..")) return absent(); return reponse(200, mime(chemin), getAssets().open(chemin), 0);
        } catch (Exception | OutOfMemoryError e) { return absent(); }
    }

    private static byte[] queue(File f, int n) throws IOException { try (RandomAccessFile r = new RandomAccessFile(f, "r")) { byte[] b = new byte[(int) Math.min(Math.max(0, n), r.length())]; r.seek(r.length() - b.length); r.readFully(b); return b; } }

    private void dire(final String js) { runOnUiThread(() -> { if (vue != null) vue.evaluateJavascript(js, null); }); }

    private void recu(JSONObject o) { dire("window.recu(" + o.toString().replace("\u2028", " ").replace("\u2029", " ") + ")"); }

    private static JSONObject objet(Object... kv) { JSONObject o = new JSONObject(); try { for (int i = 0; i < kv.length; i += 2) o.put((String) kv[i], kv[i + 1]); } catch (Exception e) { /* des clés fixes : cela n'arrive pas */ } return o; }

    /* ---------------------------------------------------------------- les fichiers qui arrivent */
    private void recevoir(Intent i) {
        if (i == null || i.getAction() == null) return; List<Uri> l = new ArrayList<>();
        if (Intent.ACTION_VIEW.equals(i.getAction()) && i.getData() != null) l.add(i.getData());
        else if (Intent.ACTION_SEND.equals(i.getAction())) { Parcelable x = i.getParcelableExtra(Intent.EXTRA_STREAM); if (x instanceof Uri) l.add((Uri) x); }
        else if (Intent.ACTION_SEND_MULTIPLE.equals(i.getAction())) { ArrayList<Parcelable> x = i.getParcelableArrayListExtra(Intent.EXTRA_STREAM); if (x != null) for (Parcelable y : x) if (y instanceof Uri) l.add((Uri) y); }
        if (l.isEmpty()) return; synchronized (attendent) { if (!pret) { attendent.addAll(l); return; } } importer(l);
    }

    @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); setIntent(i); recevoir(i); }

    private String nomDe(Uri u) {
        String n = null; try (Cursor c = getContentResolver().query(u, new String[]{OpenableColumns.DISPLAY_NAME}, null, null, null)) { if (c != null && c.moveToFirst()) n = c.getString(0); } catch (Exception e) { /* sans nom, on prend la fin de l'adresse */ }
        if (n == null || n.isEmpty()) n = u.getLastPathSegment() == null ? "livre" : new File(u.getLastPathSegment()).getName(); String t = getContentResolver().getType(u);
        if (!n.toLowerCase().matches(".*\\.(pdf|png|jpe?g|webp|json)$")) n += t == null ? "" : t.equals("application/pdf") ? ".pdf" : t.equals("image/png") ? ".png" : t.startsWith("image/") ? ".jpg" : t.equals("application/json") ? ".json" : ""; return n;
    }

    private void importer(final List<Uri> l) {
        fil.execute(() -> { int k = 0; for (Uri u : l) {
            String nom = nomDe(u); k++; try { recu(objet("attente", "Je range « " + nom + " »…")); InputStream e = getContentResolver().openInputStream(u); if (e == null) throw new IOException("vide"); String b = nom.toLowerCase();
                if (b.endsWith(".json")) { ByteArrayOutputStream s = new ByteArrayOutputStream(); byte[] t = new byte[65536]; int n; while ((n = e.read(t)) > 0) s.write(t, 0, n); e.close(); recu(objet("texte", s.toString("UTF-8"))); continue; }
                if (!b.matches(".*\\.(pdf|png|jpe?g|webp)$")) { e.close(); recu(objet("erreur", "« " + nom + " » n’est ni un PDF ni une image.")); continue; }
                String id = livres.ranger(e); recu(objet("id", id, "nom", nom, "taille", livres.fichier(id).length(), "seul", l.size() == 1));
            } catch (Exception x) { recu(objet("erreur", "Je n’arrive pas à lire « " + nom + " ».")); }
        } });
    }

    @Override protected void onActivityResult(int q, int r, Intent d) {
        super.onActivityResult(q, r, d); if (r != RESULT_OK || d == null) return;
        if (q == CHOISIR) { List<Uri> l = new ArrayList<>(); ClipData c = d.getClipData(); if (c != null) for (int i = 0; i < c.getItemCount(); i++) l.add(c.getItemAt(i).getUri()); else if (d.getData() != null) l.add(d.getData()); if (!l.isEmpty()) importer(l); }
        if (q == ENREGISTRER && d.getData() != null) { final Uri u = d.getData(); fil.execute(() -> { try (InputStream e = new FileInputStream(sortie); OutputStream s = getContentResolver().openOutputStream(u)) { byte[] b = new byte[65536]; int n; while ((n = e.read(b)) > 0) s.write(b, 0, n); recu(objet("erreur", "C’est enregistré.")); } catch (Exception x) { recu(objet("erreur", "L’enregistrement a échoué.")); } }); }
    }

    /* ---------------------------------------------------------------- ce que la page peut demander */
    private final class Pont {
        /** La page est debout : les fichiers partagés avant qu'elle ne le soit peuvent entrer. */
        @JavascriptInterface public void pret() { List<Uri> l; synchronized (attendent) { pret = true; l = new ArrayList<>(attendent); attendent.clear(); } if (!l.isEmpty()) importer(l); }

        @JavascriptInterface public void choisir() {
            runOnUiThread(() -> { Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT); i.addCategory(Intent.CATEGORY_OPENABLE); i.setType("*/*"); i.putExtra(Intent.EXTRA_MIME_TYPES, new String[]{"application/pdf", "image/*", "application/json", "application/octet-stream"}); i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
                try { startActivityForResult(i, CHOISIR); } catch (Exception e) { // Certaines liseuses n'ont pas le choix de fichiers d'Android : on essaie l'ancien, celui de leur propre bibliothèque.
                    Intent j = new Intent(Intent.ACTION_GET_CONTENT); j.addCategory(Intent.CATEGORY_OPENABLE); j.setType("*/*"); j.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true); try { startActivityForResult(Intent.createChooser(j, "Choisir un livre"), CHOISIR); } catch (Exception x) { recu(objet("erreur", "Cette liseuse n’a pas de choix de fichiers. Depuis tes fichiers, fais « Partager » puis « Banc d’essai ».")); } } });
        }

        @JavascriptInterface public int pages(String id) { return livres.pages(id); }

        @JavascriptInterface public void oublier(String id) { livres.oublier(id); }

        @JavascriptInterface public void lecture(boolean oui) { lecture = oui; }

        /** Android refuse un presse-papiers d'un mégaoctet, et ce refus fermait l'application : « Copier tous les avis » peut y arriver. */
        @JavascriptInterface public void copier(final String t) { runOnUiThread(() -> { ClipboardManager c = (ClipboardManager) getSystemService(CLIPBOARD_SERVICE); if (c != null) try { c.setPrimaryClip(ClipData.newPlainText("Rapport du Banc d’essai", t)); } catch (RuntimeException e) { recu(objet("erreur", "C’est trop long pour être copié d’un coup : copie le rapport de chaque livre.")); } }); }

        /** Un fichier à sortir arrive par morceaux : debut, morceau, morceau… puis partager ou enregistrer. */
        @JavascriptInterface public void debut(String nom) { try { File d = Sortie.dossier(Activite.this); File[] v = d.listFiles(); if (v != null) for (File f : v) f.delete(); sortie = new File(d, new File(nom).getName()); ecrit = new FileOutputStream(sortie); } catch (IOException e) { ecrit = null; } }

        @JavascriptInterface public void morceau(String b64) { try { if (ecrit != null) ecrit.write(Base64.decode(b64, Base64.DEFAULT)); } catch (IOException e) { ecrit = null; } }

        private boolean clore() { boolean ok = ecrit != null; try { if (ecrit != null) ecrit.close(); } catch (IOException e) { ok = false; } ecrit = null; if (!ok) recu(objet("erreur", "Plus de place pour préparer le fichier.")); return ok; }

        @JavascriptInterface public void partager(final String mime, final String texte) {
            if (!clore()) return; runOnUiThread(() -> { Uri u = Uri.parse("content://fr.atoutmath.banc.sortie/" + Uri.encode(sortie.getName())); Intent i = new Intent(Intent.ACTION_SEND); i.setType(mime); i.putExtra(Intent.EXTRA_STREAM, u); i.putExtra(Intent.EXTRA_SUBJECT, sortie.getName()); if (texte != null && !texte.isEmpty() && texte.length() < 100000) i.putExtra(Intent.EXTRA_TEXT, texte); i.setClipData(ClipData.newRawUri(sortie.getName(), u)); i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION); startActivity(Intent.createChooser(i, "Envoyer")); });
        }

        @JavascriptInterface public void enregistrer(final String mime) {
            if (!clore()) return; runOnUiThread(() -> { Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT); i.addCategory(Intent.CATEGORY_OPENABLE); i.setType(mime); i.putExtra(Intent.EXTRA_TITLE, sortie.getName()); try { startActivityForResult(i, ENREGISTRER); } catch (Exception e) { recu(objet("erreur", "Cette liseuse ne sait pas enregistrer un fichier : utilise « Envoyer ».")); } });
        }
    }

    /* ---------------------------------------------------------------- les boutons de l'appareil */
    @Override public boolean dispatchKeyEvent(KeyEvent e) {
        int k = e.getKeyCode(); boolean apres = k == KeyEvent.KEYCODE_VOLUME_DOWN || k == KeyEvent.KEYCODE_PAGE_DOWN, avant = k == KeyEvent.KEYCODE_VOLUME_UP || k == KeyEvent.KEYCODE_PAGE_UP;
        if (lecture && (apres || avant)) { if (e.getAction() == KeyEvent.ACTION_DOWN && e.getRepeatCount() == 0) dire("window.tournerPage(" + (apres ? 1 : -1) + ")"); return true; } return super.dispatchKeyEvent(e);
    }

    @Override public void onBackPressed() { vue.evaluateJavascript("window.retourArriere ? window.retourArriere() : false", v -> { if (!"true".equals(v)) moveTaskToBack(true); }); }

    @Override protected void onDestroy() { fil.shutdown(); if (vue != null) { vue.destroy(); vue = null; } super.onDestroy(); }
}
