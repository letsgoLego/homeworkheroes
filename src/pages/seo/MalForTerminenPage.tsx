import { Link } from '@/lib/router-compat';
import SeoArticleLayout, { FaqItem } from '@/components/SeoArticleLayout';

const related = [
  { path: '/tips/hoja-betygen', title: 'Höja betygen på vårterminen — så hjälper du ditt barn' },
  { path: '/tips/motivation-laxor', title: 'Motivera barn till läxor — utan tjat' },
  { path: '/tips/terminsstart-checklista', title: 'Terminsstart — checklista för föräldrar' },
];

const faqItems: FaqItem[] = [
  {
    question: 'Hur många mål ska ett barn ha för terminen?',
    answer:
      'Ett till tre. Fler än så blir svårt att komma ihåg och ännu svårare att följa upp. Ett mål som hålls hela terminen ger mer än fem som glöms i februari.',
  },
  {
    question: 'Från vilken ålder kan barn sätta egna mål?',
    answer:
      'Redan i lågstadiet, om målet är litet och konkret — till exempel att läsa tio minuter varje kväll. Ju äldre barnet är, desto mer av formuleringen kan barnet göra själv.',
  },
  {
    question: 'Ska man belöna barnet när målet nås?',
    answer:
      'Uppmärksamma gärna, men håll det enkelt: något ni gör tillsammans fungerar ofta bättre än pengar. Beröm ansträngningen längs vägen, inte bara slutresultatet.',
  },
  {
    question: 'Vad gör vi om målet inte nås?',
    answer:
      'Titta på vad som hindrade. Var målet för stort, blev vanan inte av, eller hände något annat under terminen? Justera målet och fortsätt — ett sänkt mål som blir av är bättre än ett högt som överges.',
  },
];

export default function MalForTerminenPage() {
  return (
    <SeoArticleLayout
      title="Sätt mål för terminen tillsammans med ditt barn"
      metaTitle="Mål för vårterminen: så sätter du mål med ditt barn"
      slug="mal-for-terminen"
      metaDescription="Så sätter ni mål för vårterminen som faktiskt håller: ett till tre mål, en vana per mål, exempel för låg-, mellan- och högstadiet och en enkel uppföljning."
      relatedArticles={related}
      toolParagraph="I Läxhjälp kan en vana, som ”läs 15 minuter”, läggas in som en återkommande uppgift som barnet bockar av, och du som förälder ser i insikterna hur veckorna har gått."
      datePublished="2026-12-28"
      dateModified="2026-12-28"
      readingTimeMin={6}
      faqItems={faqItems}
    >
      <p>
        En ny termin är en naturlig nystart. Många barn säger att de ska ”bli bättre i skolan”, men
        ett så stort mål går inte att göra något av en vanlig tisdag. Ett bra terminsmål är litet,
        barnets eget och kopplat till något som händer varje vecka.
      </p>

      <h2>Börja med att titta bakåt</h2>
      <p>Ställ tre frågor om höstterminen — och lyssna mer än du pratar:</p>
      <ul>
        <li>Vad gick bra i höstas?</li>
        <li>Vad var jobbigast?</li>
        <li>Vad skulle du vilja ha annorlunda i vår?</li>
      </ul>

      <h2>Så ser ett bra mål ut</h2>
      <ul>
        <li><strong>Barnets eget.</strong> Mål som barnet har valt blir av. Mål som du har valt blir tjat.</li>
        <li><strong>Ett till tre stycken.</strong> Hellre ett som håller än fem som glöms.</li>
        <li><strong>Något barnet gör, inte något barnet får.</strong> ”A i matte” styr barnet inte över själv. ”Räkna 20 minuter tre dagar i veckan” gör barnet det.</li>
        <li><strong>Går att se.</strong> Efter en vecka ska ni kunna svara ja eller nej på om det blev av.</li>
      </ul>

      <h2>Gör om målet till en vana</h2>
      <p>
        Varje mål behöver en vana: <em>vad</em>, <em>när</em> och <em>var</em>. Koppla gärna vanan
        till något som redan händer.
      </p>
      <ul>
        <li>”Jag vill bli säkrare på engelska” → tio minuter glosor efter mellanmålet, måndag till torsdag.</li>
        <li>”Jag vill slippa plugga kvällen före prov” → lägga ut pluggpassen samma dag provet meddelas.</li>
        <li>”Jag vill inte glömma idrottskläderna” → packa väskan kvällen innan.</li>
      </ul>

      <h2>Exempel per ålder</h2>
      <h3>Lågstadiet (åk 1–3)</h3>
      <ul>
        <li>Läsa tio minuter varje kväll.</li>
        <li>Packa väskan själv kvällen innan.</li>
        <li>Kunna tvåans, femmans och tians tabell till sportlovet.</li>
      </ul>
      <h3>Mellanstadiet (åk 4–6)</h3>
      <ul>
        <li>Göra läxan samma dag den delas ut, eller planera in den direkt.</li>
        <li>Börja plugga till prov minst fyra dagar innan.</li>
        <li>Räcka upp handen minst en gång varje mattelektion.</li>
      </ul>
      <h3>Högstadiet (åk 7–9)</h3>
      <ul>
        <li>Lämna in alla uppgifter i tid.</li>
        <li>Fråga läraren i ett ämne vad som krävs för nästa betygssteg — och arbeta med just det.</li>
        <li>Mobilen i ett annat rum under pluggpassen.</li>
      </ul>

      <h2>Skriv ner och sätt upp</h2>
      <p>
        Skriv målen på ett papper med barnets egna ord och sätt upp det där ni ser det — på
        kylskåpet eller vid skrivbordet. Ett mål som bara finns i huvudet är borta efter
        sportlovet.
      </p>

      <h2>Följ upp — kort och ofta</h2>
      <ul>
        <li><strong>Varje vecka:</strong> två minuter på söndagen. Blev vanan av? Vad stod i vägen?</li>
        <li><strong>Vid sportlovet och påsklovet:</strong> en lite längre avstämning. Behöver målet höjas, sänkas eller bytas?</li>
        <li><strong>Fira det som blev av,</strong> även när det inte blev allt.</li>
      </ul>
      <p>
        Söndagsavstämningen passar bra ihop med{' '}
        <Link to="/tips/veckoplanering-familj">familjens veckoplanering</Link>.
      </p>

      <h2>Vanliga fällor</h2>
      <ul>
        <li><strong>Förälderns mål i barnets mun.</strong> Om barnet rycker på axlarna är det inte barnets mål.</li>
        <li><strong>För många mål.</strong> Stryk tills det finns högst tre kvar.</li>
        <li><strong>Bara resultatmål.</strong> Lägg alltid till vad barnet ska göra varje vecka.</li>
        <li><strong>Ingen uppföljning.</strong> Utan avstämning finns målet bara i januari.</li>
      </ul>

      <h2>Sammanfattning</h2>
      <p>
        Låt barnet välja ett till tre mål, gör om varje mål till en vana med tid och plats, skriv
        ner dem och stäm av kort varje vecka. Vill ni rikta målen mot betygen finns nästa steg i
        guiden om att <Link to="/tips/hoja-betygen">höja betygen på vårterminen</Link>.
      </p>
    </SeoArticleLayout>
  );
}
