package fr.atoutmath.banc;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;

import java.io.File;
import java.io.FileNotFoundException;

/** Ce qu'on prête aux autres applications : le rapport, en lecture, et rien d'autre. Android exige ce guichet depuis sa version 7. */
public class Sortie extends ContentProvider {
    static File dossier(android.content.Context c) { File d = new File(c.getCacheDir(), "sortie"); d.mkdirs(); return d; }

    /** Le NOM seul, jamais un chemin : « ../livres/… » demandé par une autre application ne doit mener nulle part. */
    private File fichier(Uri u) { return new File(dossier(getContext()), new File(String.valueOf(u.getLastPathSegment())).getName()); }

    @Override public boolean onCreate() { return true; }

    @Override public ParcelFileDescriptor openFile(Uri u, String mode) throws FileNotFoundException { return ParcelFileDescriptor.open(fichier(u), ParcelFileDescriptor.MODE_READ_ONLY); }

    @Override public String getType(Uri u) { String n = fichier(u).getName(); return n.endsWith(".pdf") ? "application/pdf" : n.endsWith(".json") ? "application/json" : "text/plain"; }

    @Override public Cursor query(Uri u, String[] colonnes, String s, String[] a, String t) {
        String[] c = colonnes != null ? colonnes : new String[]{OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE}; File f = fichier(u); Object[] v = new Object[c.length];
        for (int i = 0; i < c.length; i++) v[i] = OpenableColumns.DISPLAY_NAME.equals(c[i]) ? f.getName() : OpenableColumns.SIZE.equals(c[i]) ? (Object) f.length() : null;
        MatrixCursor m = new MatrixCursor(c, 1); m.addRow(v); return m;
    }

    @Override public Uri insert(Uri u, ContentValues v) { return null; }

    @Override public int delete(Uri u, String s, String[] a) { return 0; }

    @Override public int update(Uri u, ContentValues v, String s, String[] a) { return 0; }
}
