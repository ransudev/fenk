import Image from "next/image";
import { site } from "@/content/site";
import Barcode from "./Barcode";
import Tribal from "./Tribal";
import s from "./card.module.css";

export default function CardFront({ inactive = false }: { inactive?: boolean }) {
  const yy = `'${site.classOf.slice(-2)}`;
  return (
    <div className={`${s.face} ${s.front}`} inert={inactive}>
      <div className={`${s.holo} holo`} aria-hidden="true" />
      <div className={s.shine} aria-hidden="true" />

      <header className={s.top}>
        <span className={s.club}>{site.clubName}</span>
        <h1 className={s.idTitle}>
          Identity Card <span className="sr-only">for {site.name}</span>
        </h1>
      </header>

      <div className={s.body}>
        <div className={s.photo}>
          <Image src={site.photo} alt={`Portrait of ${site.name}`} fill sizes="(max-width: 600px) 30vw, 220px" unoptimized={site.photo.endsWith(".svg")} priority />
        </div>

        <div className={s.info}>
          <span className={s.classPill}>
            Class<b>{yy}</b>
          </span>
          <dl className={s.fields}>
            <div className={s.span}>
              <dd>{site.name}</dd>
              <dt>Name</dt>
            </div>
            <div className={s.span}>
              <dd>{site.university}</dd>
              <dt>University</dt>
            </div>
            <div>
              <dd>{site.major}</dd>
              <dt>Major</dt>
            </div>
          </dl>
        </div>
      </div>

      <Tribal className={s.mark} />

      <div className={s.band}>
        <div className={s.code}>
          <Barcode className={s.barcode} text={site.name} />
          <span className={s.codeText}>
            <span>{site.cardTitle.toUpperCase()}</span>
            <span>{site.classOf.slice(-2)}</span>
          </span>
        </div>
      </div>
    </div>
  );
}
