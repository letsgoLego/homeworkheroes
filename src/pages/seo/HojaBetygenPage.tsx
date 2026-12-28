import { Link } from '@/lib/router-compat';
import SeoArticleLayout, { FaqItem } from '@/components/SeoArticleLayout';

const related = [
  { path: '/tips/hogstadiet-studieteknik', title: 'Studieteknik för högstadiet (åk 7–9)' },
  { path: '/tips/nationella-prov', title: 'Nationella prov i åk 3, 6 och 9 — så förbereder ni er' },
  { path: '/tips/mal-for-terminen', title: 'Sätt mål för terminen tillsammans med ditt barn' },
];

const faqItems: FaqItem[] = [
  {
    question: 'Går det att höja betygen på en termin?',
    answer:
      'Ja. Läraren bedömer vad eleven har visat till och med den aktuella terminen, så nya kunskaper under våren räknas. Störst chans har den som tidigt frågar läraren vad som saknas och sedan arbetar jämnt över terminen i stället för att ta allt i maj.',
  },
  {
    question: 'Hur mycket ska en förälder lägga sig i betygen?',
    answer:
      'Hjälp till med ramarna — tid, plats, planering och förhör — men låt barnet äga målet och arbetet. Fråga hellre ”vad är nästa steg?” än ”varför fick du bara ett D?”.',
  },
  {
    question: 'Vilket ämne ska man börja med?',
    answer:
      'Börja med ämnen där barnet riskerar F, eftersom godkänt betyg krävs för att vara behörig till gymnasiet. Välj därefter ett eller två ämnen där barnet ligger nära nästa betygssteg.',
  },
  {
    question: 'Hur räknas meritvärdet?',
    answer:
      'Meritvärdet är summan av de 16 bästa betygen i slutbetyget från årskurs 9, plus ett sjuttonde om eleven har betyg i moderna språk. E ger 10 poäng och varje steg uppåt ger 2,5 poäng till, upp till 20 för ett A.',
  },
];

export default function HojaBetygenPage() {
  return (
    <SeoArticleLayout
      title="Höja betygen på vårterminen — så hjälper du ditt barn"
      metaTitle="Höja betygen på vårterminen: 6 steg för föräldrar"
      slug="hoja-betygen"
      metaDescription="Så hjälper du ditt barn att höja betygen under vårterminen: ta reda på läget, välj rätt ämnen, plugga i korta pass och följ upp — utan att ta över."
      relatedArticles={related}
      toolParagraph="I Läxhjälp lägger Pluggcoachen ut korta pluggpass inför varje prov och inlämning över veckan, så att arbetet blir jämnt i stället för att samlas kvällen före."
      datePublished="2026-12-28"
      dateModified="2026-12-28"
      readingTimeMin={7}
      faqItems={faqItems}
    >
      <p>
        Vårterminen är läsårets längsta, och för den som går i nian är det vårens betyg som blir
        slutbetyget. Det gör januari till ett bra tillfälle att bestämma sig. Betyg höjs sällan av
        ett stort ryck i maj — de höjs av små, jämna insatser från första veckan.
      </p>

      <h2>Kort om hur betygen fungerar</h2>
      <ul>
        <li><strong>Betyg från årskurs 6.</strong> Terminsbetyg sätts i slutet av varje termin från årskurs 6. En del skolor sätter betyg redan från årskurs 4.</li>
        <li><strong>Skalan A–F.</strong> A–E är godkända betyg, F är inte godkänt.</li>
        <li><strong>Hela bilden räknas.</strong> Läraren gör en allsidig bedömning av vad eleven har visat till och med den aktuella terminen — inte bara det senaste provet.</li>
        <li><strong>Slutbetyget i nian.</strong> Det är slutbetyget från årskurs 9 som används när man söker till gymnasiet.</li>
      </ul>
      <p>
        Mer om reglerna finns hos{' '}
        <a href="https://www.skolverket.se/prov-och-bedomning/betyg/fran-bedomningar-till-betyg/terminsbetyg" target="_blank" rel="noopener noreferrer">Skolverket</a>.
      </p>

      <h2>1. Ta reda på läget</h2>
      <p>
        Titta på höstterminens betyg eller omdömen tillsammans. Be sedan barnet ställa en enda
        fråga till läraren i de ämnen som känns viktigast: <em>”Vad behöver jag visa för att nå
        nästa betyg?”</em> Svaret är ofta mer konkret än man tror — en förmåga som saknas, en
        uppgift som inte lämnades in, eller att svaren behöver utvecklas mer.
      </p>

      <h2>2. Välj ett eller två ämnen</h2>
      <p>
        Den som försöker höja allt på en gång tröttnar i februari. Välj ett eller två ämnen där
        barnet ligger nära nästa steg, och håll de andra ämnena på samma nivå som i höstas.
      </p>

      <h2>3. Börja där det väger tyngst</h2>
      <ul>
        <li><strong>Risk för F går först.</strong> För att vara behörig till ett nationellt gymnasieprogram krävs godkänt i svenska, engelska och matematik samt i minst fem andra ämnen för yrkesprogram och minst nio andra ämnen för högskoleförberedande program.</li>
        <li><strong>Meritvärdet är summan av de 16 bästa betygen.</strong> Varje betygssteg uppåt ger 2,5 poäng. Två ämnen som går från D till C ger alltså 5 poäng.</li>
        <li><strong>Prata med läraren i tid</strong> om barnet riskerar F. Skolan har ansvar för att ge stöd, och ju tidigare ni tar kontakt desto mer hinner hända.</li>
      </ul>
      <p>
        Behörighetskraven beskrivs i{' '}
        <a href="https://utbildningsguiden.skolverket.se/gymnasieskolan/ansokan-behorighet-och-meritvarde/vad-kravs-for-att-komma-in-pa-gymnasiet" target="_blank" rel="noopener noreferrer">Skolverkets utbildningsguide</a>.
      </p>

      <h2>4. Plugga smartare, inte längre</h2>
      <ul>
        <li><strong>Korta pass:</strong> tre pass på 20 minuter olika dagar ger mer än en timme kvällen före provet.</li>
        <li><strong>Förhör i stället för att läsa om:</strong> lägg undan boken och försök svara. Det som inte går att svara på är det som ska tränas.</li>
        <li><strong>Börja samma dag provet meddelas:</strong> lägg ut passen direkt, så blir de av.</li>
      </ul>
      <p>
        Metoderna beskrivs närmare i guiderna om{' '}
        <Link to="/tips/studieteknik-barn">studieteknik för barn</Link> och{' '}
        <Link to="/tips/hogstadiet-studieteknik">studieteknik för högstadiet</Link>.
      </p>

      <h2>5. Gör det enkla som många missar</h2>
      <ul>
        <li><strong>Lämna in allt, i tid.</strong> En uppgift som aldrig lämnas in kan läraren inte bedöma.</li>
        <li><strong>Var med på lektionerna.</strong> Det eleven säger och gör i klassrummet ingår i lärarens underlag.</li>
        <li><strong>Be om återkoppling</strong> och använd den i nästa uppgift.</li>
        <li><strong>Fråga när något är oklart</strong> — samma vecka, inte dagen före provet.</li>
      </ul>

      <h2>6. Följ upp var tredje vecka</h2>
      <p>
        Sätt er tio minuter ungefär var tredje vecka: Vad har gått bra? Vad kommer härnäst?
        Behöver planen ändras? Korta avstämningar gör att ni upptäcker problem medan det finns tid
        kvar. Hur ni formulerar målen kan ni läsa om i guiden om att{' '}
        <Link to="/tips/mal-for-terminen">sätta mål för terminen</Link>.
      </p>

      <h2>Din roll som förälder</h2>
      <ul>
        <li><strong>Gör:</strong> hjälp till med tid, plats och planering, förhör när barnet ber om det och beröm arbetet snarare än resultatet.</li>
        <li><strong>Undvik:</strong> att jämföra med syskon och kompisar, att lova stora belöningar för ett visst betyg och att göra uppgifterna åt barnet.</li>
        <li><strong>Håll koll på orken.</strong> Högre betyg ska inte kosta sömn och fritid. Läs mer om <Link to="/tips/laxstress">läxstress</Link> och om <Link to="/tips/somn-och-skolarbete">sömn och skolarbete</Link>.</li>
      </ul>

      <h2>Sammanfattning</h2>
      <p>
        Fråga läraren vad som saknas, välj ett eller två ämnen, sprid ut pluggandet i korta pass
        och stäm av var tredje vecka. Då har barnet en plan som går att hålla hela vägen till juni.
      </p>
    </SeoArticleLayout>
  );
}
