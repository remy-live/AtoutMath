package fr.atoutmath.banc;

import android.graphics.Bitmap;
import android.graphics.Color;
import android.graphics.pdf.PdfRenderer;
import android.os.ParcelFileDescriptor;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.security.MessageDigest;

/**
 * Les livres rangés dans l'application, et leurs pages dessinées par le moteur d'Android.
 *
 * UN SEUL PDF OUVERT, UNE SEULE PAGE À LA FOIS : c'est la règle de PdfRenderer, d'où les méthodes « synchronized ».
 */
final class Livres {
    private final File dossier;
    private String ouvert = "";
    private PdfRenderer pdf;
    private ParcelFileDescriptor porte;

    Livres(File racine) { dossier = new File(racine, "livres"); dossier.mkdirs(); }

    /** Un identifiant est une empreinte : seize signes, chiffres et lettres de a à f. Tout le reste est refusé. */
    File fichier(String id) { return id != null && id.matches("[0-9a-f]{16}") ? new File(dossier, id) : null; }

    /** Copier un fichier reçu, au fil de l'eau, en calculant son empreinte. Rend l'identifiant. */
    String ranger(InputStream de) throws Exception {
        File t = File.createTempFile("arrive", ".tmp", dossier); MessageDigest m = MessageDigest.getInstance("SHA-256");
        try (InputStream e = de; FileOutputStream s = new FileOutputStream(t)) { byte[] b = new byte[65536]; int n; while ((n = e.read(b)) > 0) { m.update(b, 0, n); s.write(b, 0, n); } } catch (IOException x) { t.delete(); throw x; }
        StringBuilder id = new StringBuilder(); byte[] h = m.digest(); for (int i = 0; i < 8; i++) id.append(String.format("%02x", h[i] & 255));
        File f = fichier(id.toString()); if (f.exists()) t.delete(); else if (!t.renameTo(f)) { t.delete(); throw new IOException("rangement impossible"); } return id.toString();
    }

    synchronized void oublier(String id) { if (ouvert.equals(id)) fermer(); File f = fichier(id); if (f != null) f.delete(); }

    private void fermer() { try { if (pdf != null) pdf.close(); } catch (Exception e) { /* déjà fermé */ } try { if (porte != null) porte.close(); } catch (Exception e) { /* déjà fermée */ } pdf = null; porte = null; ouvert = ""; }

    private void ouvrir(String id) throws IOException { if (pdf != null && ouvert.equals(id)) return; fermer(); File f = fichier(id); if (f == null || !f.exists()) throw new IOException("livre absent"); porte = ParcelFileDescriptor.open(f, ParcelFileDescriptor.MODE_READ_ONLY); pdf = new PdfRenderer(porte); ouvert = id; }

    /** Combien de pages ? −1 quand Android ne sait pas ouvrir ce PDF : l'application s'en remet alors à pdf.js. */
    synchronized int pages(String id) { try { ouvrir(id); return pdf.getPageCount(); } catch (Exception | OutOfMemoryError e) { fermer(); return -1; } }

    /** Une page en JPEG, large de tant de points. Fond blanc : un PDF ne dessine pas son papier. */
    synchronized byte[] page(String id, int n, int large) throws IOException {
        ouvrir(id); int w = Math.max(60, Math.min(3000, large));
        try (PdfRenderer.Page p = pdf.openPage(n - 1)) {
            int h = Math.max(1, Math.round((float) w * p.getHeight() / p.getWidth())); if (h > 6000) { w = Math.max(1, w * 6000 / h); h = 6000; }
            Bitmap b = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888); try { b.eraseColor(Color.WHITE); p.render(b, null, null, PdfRenderer.Page.RENDER_MODE_FOR_DISPLAY); ByteArrayOutputStream s = new ByteArrayOutputStream(w * h / 6); b.compress(Bitmap.CompressFormat.JPEG, w < 400 ? 80 : 93, s); return s.toByteArray(); } finally { b.recycle(); }
        }
    }
}
