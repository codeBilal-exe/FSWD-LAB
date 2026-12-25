import { Link } from "react-router-dom";

export default function NotFound() {
  return <main className="content-page not-found"><p className="eyebrow">404 / NOT FOUND</p><h1>This shelf is empty.</h1><p>The page may have moved, or the address is incorrect.</p><Link className="dark-button button-link" to="/">Back to the shop</Link></main>;
}
