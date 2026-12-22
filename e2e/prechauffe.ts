/** Le Postgres de démo met quelques secondes à démarrer : on le réveille avant les tests. */
export default async function prechauffe() {
  const base = "http://localhost:3210";
  await fetch(`${base}/api/demo/wird_lire`, { method: "POST", body: '{"p_id":"x"}' });
  await Promise.all([fetch(`${base}/z/000000000000`), fetch(`${base}/opengraph-image`)]);
}
