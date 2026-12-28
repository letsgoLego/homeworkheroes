import { Link } from '@/lib/router-compat';
import SeoArticleLayout, { FaqItem } from '@/components/SeoArticleLayout';

const related = [
  { path: '/tips/studieteknik-barn', title: 'Studieteknik för barn — metoder som fungerar' },
  { path: '/tips/hogstadiet-studieteknik', title: 'Studieteknik för högstadiet (åk 7–9)' },
  { path: '/tips/laxstress', title: 'Läxstress hos barn — så minskar ni den tillsammans' },
];

const faqItems: FaqItem[] = [
  {
    question: 'Avgör det nationella provet betyget?',
    answer:
      'Nej. Enligt Skolverket ska läraren särskilt beakta provresultatet när betyget sätts, men provet får inte ensamt avgöra betyget. Läraren väger det samman med allt annat eleven har visat. I årskurs 3 sätts inga betyg.',
  },
  {
    question: 'När är de nationella proven läsåret 2026/27?',
    answer:
      'I årskurs 3 görs proven någon gång mellan 15 mars och 21 maj 2027 — skolan väljer dagar. I årskurs 6 och 9 görs de muntliga delproven vecka 45–49 hösten 2026 och de skriftliga under våren 2027 på datum som Skolverket har bestämt.',
  },
  {
    question: 'Kan man plugga till nationella prov?',
    answer:
      'Proven utgår från kursplanen och inte från något särskilt läromedel, så det finns ingen lista att plugga in. Det som hjälper är att repetera grunderna lite i taget, öva på provformen och se till att barnet är utvilat.',
  },
  {
    question: 'Vad händer om mitt barn är sjukt på provdagen?',
    answer:
      'Då är det rektorn som beslutar om eleven ska få göra provet i efterhand. Kontakta skolan så snart som möjligt och fråga vad som gäller.',
  },
  {
    question: 'Kan mitt barn få anpassningar under provet?',
    answer:
      'Ja, elever med funktionsnedsättning eller läs- och skrivsvårigheter kan få provgenomförandet anpassat. Det är rektorn som beslutar, det krävs ingen formell diagnos och det behöver förberedas i god tid — ta upp det med läraren tidigt.',
  },
];

export default function NationellaProvPage() {
  return (
    <SeoArticleLayout
      title="Nationella prov i åk 3, 6 och 9 — så förbereder ni er hemma"
      metaTitle="Nationella prov åk 3, 6 och 9: datum 2027 och tips hemma"
      slug="nationella-prov"
      metaDescription="Nationella prov i årskurs 3, 6 och 9: vilka ämnen, datum läsåret 2026/27, hur mycket provet betyder och hur ni förbereder er hemma utan stress."
      relatedArticles={related}
      toolParagraph="I Läxhjälp lägger du in provdatumet, så föreslår Pluggcoachen några pass på ca 20 minuter fram till provet — Förstå, Träna och Repetera — på dagar då barnet har tid."
      datePublished="2026-12-15"
      dateModified="2026-12-15"
      readingTimeMin={8}
      faqItems={faqItems}
    >
      <p>
        Nationella prov görs av alla elever i årskurs 3, 6 och 9. De kan låta stora och avgörande,
        men de är framför allt ett stöd för läraren. Här får du veta vilka ämnen som ingår, när
        proven görs läsåret 2026/27 och vad som faktiskt hjälper hemma.
      </p>

      <h2>Vad är nationella prov?</h2>
      <p>
        Enligt{' '}
        <a href="https://www.skolverket.se/prov-och-bedomning/nationella-prov" target="_blank" rel="noopener noreferrer">
          Skolverket
        </a>{' '}
        är nationella prov ett stöd för att bedöma elevers kunskaper och sätta betyg likvärdigt och
        rättvist. Proven är obligatoriska. De utgår från kursplanen, inte från något visst
        läromedel eller arbetssätt, och består av flera delprov där eleven får visa vad den kan på
        olika sätt.
      </p>

      <h2>Vilka ämnen och när? Läsåret 2026/27</h2>
      <p>
        Datumen nedan kommer från{' '}
        <a
          href="https://www.skolverket.se/prov-och-bedomning/nationella-prov/provdatum/provdatum-for-grundskola-sameskola-specialskola"
          target="_blank"
          rel="noopener noreferrer"
        >
          Skolverkets sida om provdatum
        </a>
        . Stäm alltid av med skolan, som bestämmer när delprov inom en provperiod görs.
      </p>

      <h3>Årskurs 3</h3>
      <ul>
        <li><strong>Ämnen:</strong> matematik samt svenska eller svenska som andraspråk.</li>
        <li><strong>När:</strong> någon gång 15 mars–21 maj 2027. Skolan väljer dagar.</li>
        <li>Inga betyg sätts i årskurs 3. Provet visar läraren hur barnet ligger till.</li>
      </ul>

      <h3>Årskurs 6</h3>
      <ul>
        <li><strong>Ämnen:</strong> svenska eller svenska som andraspråk, engelska och matematik.</li>
        <li><strong>Muntliga delprov:</strong> vecka 45–49 hösten 2026.</li>
        <li><strong>Engelska:</strong> 19 och 21 april 2027.</li>
        <li><strong>Svenska:</strong> 27 och 29 april 2027.</li>
        <li><strong>Matematik:</strong> 11 och 13 maj 2027.</li>
      </ul>

      <h3>Årskurs 9</h3>
      <ul>
        <li><strong>Ämnen:</strong> svenska eller svenska som andraspråk, engelska, matematik, ett NO-ämne och ett SO-ämne.</li>
        <li><strong>Muntliga delprov i svenska och engelska:</strong> vecka 45–49 hösten 2026.</li>
        <li><strong>Svenska:</strong> 17 och 19 mars 2027.</li>
        <li><strong>Engelska:</strong> 13 och 15 april 2027.</li>
        <li><strong>NO (biologi, fysik eller kemi):</strong> 20 april 2027.</li>
        <li><strong>SO (geografi, historia, religionskunskap eller samhällskunskap):</strong> 28 april och 4 maj 2027.</li>
        <li><strong>Matematik:</strong> 12 och 14 maj 2027.</li>
      </ul>

      <h2>Hur mycket betyder provet för betyget?</h2>
      <p>
        Läraren ska <em>särskilt beakta</em> provresultatet när betyget sätts. Det betyder, enligt{' '}
        <a
          href="https://www.skolverket.se/prov-och-bedomning/nationella-prov/genomforande-och-anpassningar/nationella-provets-betydelse-for-betyget"
          target="_blank"
          rel="noopener noreferrer"
        >
          Skolverket
        </a>
        , att provet väger tyngre än andra enskilda underlag — men det får inte ensamt avgöra
        betyget. Betyget kan därför bli både högre och lägre än provbetyget. Det är värt att säga
        till ett nervöst barn: en dålig dag avgör inte allt.
      </p>

      <h2>Så förbereder ni er hemma</h2>
      <ol>
        <li><strong>Skriv in datumen.</strong> Fråga läraren vilka dagar som gäller och lägg in dem i kalendern, så att ingen blir överraskad.</li>
        <li><strong>Repetera lite i taget.</strong> Några korta pass i veckan under ett par veckor ger mer än en lång kväll före provet. Se guiden om <Link to="/tips/studieteknik-barn">studieteknik</Link>.</li>
        <li><strong>Öva på formen.</strong> Fråga läraren om det finns exempeluppgifter. Att ha sett hur uppgifterna ser ut minskar nervositeten.</li>
        <li><strong>Träna på att förklara.</strong> Låt barnet berätta högt hur det tänker i matte, eller återberätta en text. Flera delprov handlar om att visa hur man resonerar.</li>
        <li><strong>Håll vardagen lugn.</strong> Sömn, frukost och en vanlig kväll dagen före gör mer nytta än sent pluggande.</li>
      </ol>

      <h2>Tips per årskurs</h2>
      <h3>Årskurs 3</h3>
      <p>
        Skolan brukar göra proven till en vanlig del av skoldagen, och barnen behöver inte plugga
        hemma. Fortsätt med läsläxan och vardagsmatten som vanligt — se guiderna om{' '}
        <Link to="/tips/laslaxa">läsläxan</Link> och{' '}
        <Link to="/tips/multiplikationstabellen">multiplikationstabellen</Link>.
      </p>
      <h3>Årskurs 6</h3>
      <p>
        Här sätts betyg för första gången, och många barn känner av allvaret. Hjälp till med
        planeringen: vilka veckor ligger proven, och vilka kvällar finns det tid? Läs gärna högt
        och prata engelska hemma inför de muntliga delproven.
      </p>
      <h3>Årskurs 9</h3>
      <p>
        Våren i nian är tät, med flera prov nära varandra. Låt tonåringen äga planeringen, men
        erbjud dig att gå igenom den tillsammans. Läs mer i guiden om{' '}
        <Link to="/tips/hogstadiet-studieteknik">studieteknik för högstadiet</Link>.
      </p>

      <h2>Om barnet är oroligt</h2>
      <ul>
        <li>Berätta att provet är till för att hjälpa läraren, inte för att sätta dit någon.</li>
        <li>Prata om vad barnet redan kan, inte bara om det som är svårt.</li>
        <li>Blir oron stor: kontakta läraren. Skolan kan anpassa hur provet genomförs.</li>
        <li>Fler råd finns i guiden om <Link to="/tips/laxstress">läxstress</Link>.</li>
      </ul>

      <h2>Sammanfattning</h2>
      <p>
        Nationella prov är ett stöd för läraren och avgör inte betyget på egen hand. Ta reda på
        datumen, repetera i korta pass under några veckor och håll dagarna runt provet lugna. Det
        räcker långt.
      </p>
    </SeoArticleLayout>
  );
}
