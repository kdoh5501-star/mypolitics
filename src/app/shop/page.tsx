import Link from "next/link";
import { Page, Ph } from "@/components/ui-kit";
import { products } from "@/lib/data";
export default function P() { return (<Page eyebrow="CHEER SHOP" title="쇼핑몰" lead="당신의 목소리에 빛을 더하는 굿즈"><div className="grid g4">{products.map((p) => (<Link key={p.id} href={`/shop/${p.id}`} className="module" style={{ padding: 12 }}><Ph label="상품 이미지" h={150} /><div className="eyebrow" style={{ marginTop: 8 }}>{p.kind}</div><b>{p.name}</b><div className="chip gray" style={{ marginTop: 6 }}>출시 준비 중</div></Link>))}</div></Page>); }
