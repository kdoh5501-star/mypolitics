import { Page, Module } from "@/components/ui-kit";
import { MapView } from "@/components/widgets";
export default function P() { return (<Page eyebrow="POLITICAL ATLAS" title="정치지도" lead="지역을 선택하고, 정당별 구성과 인물을 함께 살펴보세요."><Module><MapView /><p className="meta" style={{ marginTop: 10 }}>지역 버튼은 SVG 행정구역 지도로 교체할 수 있습니다.</p></Module></Page>); }
