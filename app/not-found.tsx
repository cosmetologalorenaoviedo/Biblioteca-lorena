import Link from "next/link";
export default function NoEncontrado() {
  return <section className="seccion"><div className="contenedor vacio"><h2>No encontramos esta página</h2><Link className="btn" href="/biblioteca">Ir a la biblioteca</Link></div></section>;
}
