import { notFound } from 'next/navigation';
/** Unknown addresses show the shop's own "not found" page. */
export default function Missing() { notFound(); }
