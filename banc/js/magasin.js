// CE QUE LE BANC RETIENT, dans l'appareil et nulle part ailleurs : les livres, les avis, les traits. Rien ne part sur Internet — et, sur la
// liseuse, l'application n'a même pas le droit d'y aller.
const NOM = 'banc-essai', TABLES = { livres: 'id', octets: 'id', avis: 'cle', traits: 'cle', vignettes: 'cle' };
let base = null;
const promis = (r) => new Promise((ok, ko) => { r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error); });
async function ouvrir() {
    if (base) return base;
    const r = indexedDB.open(NOM, 1); r.onupgradeneeded = () => { for (const t of Object.keys(TABLES)) if (!r.result.objectStoreNames.contains(t)) r.result.createObjectStore(t, { keyPath: TABLES[t] }); };
    base = await promis(r); base.onclose = () => { base = null; }; return base;
}
const table = async (t, m) => (await ouvrir()).transaction(t, m).objectStore(t);
export const lire = async (t, cle) => promis((await table(t, 'readonly')).get(cle));
export const tout = async (t) => promis((await table(t, 'readonly')).getAll());
/** Tout ce qui appartient à un livre : ses clés commencent par « identifiant/ ». */
export const duLivre = async (t, id) => promis((await table(t, 'readonly')).getAll(IDBKeyRange.bound(id + '/', id + '/\uffff')));
export const poser = async (t, v) => promis((await table(t, 'readwrite')).put(v));
export const oter = async (t, cle) => promis((await table(t, 'readwrite')).delete(cle));
export async function oterLivre(id) { for (const t of ['livres', 'octets']) await oter(t, id); for (const t of ['avis', 'traits', 'vignettes']) await promis((await table(t, 'readwrite')).delete(IDBKeyRange.bound(id + '/', id + '/\uffff'))); }
/** Demander au navigateur de ne pas faire le ménage là-dedans quand le disque se remplit. */
export const garder = () => { try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => 0); } catch (e) { /* un vieux navigateur : on s'en passe */ } };
