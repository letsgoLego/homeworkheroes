import { Link } from '@/lib/router-compat';
import SeoArticleLayout, { FaqItem } from '@/components/SeoArticleLayout';

const related = [
  { path: '/tips/laslaxa', title: 'Läsläxan — så får ni den att fungera hemma' },
  { path: '/tips/lasforstaelse-barn', title: 'Läsförståelse hos barn (åk 1–6)' },
  { path: '/tips/motivation-laxor', title: 'Motivera barn till läxor — utan tjat' },
];

const faqItems: FaqItem[] = [
  {
    question: 'Hur mycket ska barn läsa på jullovet?',
    answer:
      'Det finns ingen regel, men 10–20 minuter de flesta dagar är ett rimligt mål som går att hålla. Bestäm hellre ett litet mål som blir av än ett stort som ger dåligt samvete.',
  },
  {
    question: 'Räknas ljudböcker och serier som läsning?',
    answer:
      'Ja, som en del. Serier och faktaböcker är läsning. Ljudböcker tränar inte avkodningen, men de ger ord och berättelser — särskilt om barnet följer med i texten samtidigt. Blanda gärna.',
  },
  {
    question: 'Ska man läsa varje dag på lovet?',
    answer:
      'Nej, det behöver inte bli varje dag. Julafton och resdagar får vara lediga. Sikta på de flesta dagar, och börja om nästa dag utan att göra en sak av dagen som föll bort.',
  },
  {
    question: 'Vad gör jag om barnet inte vill läsa på lovet?',
    answer:
      'Låt barnet välja bok själv, korta ner stunden och läs tillsammans — varannan sida eller högt för barnet. Lovet är till för att läsningen ska vara lustfylld, inte för att bli en läxa till.',
  },
];

export default function LasningJullovetPage() {
  return (
    <SeoArticleLayout
      title="Läsning på jullovet — så håller ni läsningen uppe"
      metaTitle="Läsning på jullovet: så håller barnet läsningen uppe"
      slug="lasning-jullovet"
      metaDescription="Så håller barnet läsningen uppe på jullovet utan tjat: ett lagom mål, tio enkla idéer och hur ni följer läsningen dag för dag med Lov-läget i Läxhjälp."
      relatedArticles={related}
      toolParagraph="Med Lov-läget i Läxhjälp pausas de vanliga läxpåminnelserna, och barnet får i stället 1–3 egna lovmål — till exempel ”Läs 15 minuter om dagen” — att fylla i varje dag."
      datePublished="2026-12-15"
      dateModified="2026-12-15"
      readingTimeMin={6}
      faqItems={faqItems}
    >
      <p>
        Jullovet är två–tre veckor utan läsläxa. För ett barn som just har fått upp farten kan det
        märkas när skolan börjar igen i januari. Samtidigt ska lovet vara ledigt. Lösningen är inte
        mer läxa, utan en liten daglig lässtund som barnet själv har varit med och bestämt.
      </p>

      <h2>Sätt ett lagom mål tillsammans</h2>
      <ul>
        <li><strong>Litet och tydligt:</strong> ”15 minuter om dagen” eller ”två böcker på lovet” är lättare att hålla än ”läs mer”.</li>
        <li><strong>Barnet väljer:</strong> låt barnet vara med och bestämma både mål och böcker.</li>
        <li><strong>Lediga dagar ingår:</strong> kom överens från början om att julafton och resdagar är fria.</li>
        <li><strong>Hellre ofta än länge:</strong> en kort stund de flesta dagar håller läsningen igång bättre än ett långt pass någon enstaka gång.</li>
      </ul>

      <h2>Tio sätt att få in läsning på jullovet</h2>
      <ol>
        <li><strong>Gå till biblioteket första lovdagen.</strong> Låt barnet låna en hög och välja fritt.</li>
        <li><strong>Lägg en bok under granen.</strong> En bok som barnet har önskat sig blir oftast läst.</li>
        <li><strong>Läsmys på morgonen.</strong> Läs i pyjamas innan skärmarna kommer fram.</li>
        <li><strong>Läs högt för barnet.</strong> En kapitelbok som hela familjen följer under lovet.</li>
        <li><strong>Läs det som ändå finns.</strong> Recept till julbaket, spelregler, instruktioner till julklapparna.</li>
        <li><strong>Serier och faktaböcker räknas.</strong> Lovet är rätt tillfälle för det barnet själv tycker är roligt.</li>
        <li><strong>Ljudbok i bilen.</strong> Passar bra på långa resor till släkten.</li>
        <li><strong>Läs för någon.</strong> Ett småsyskon, mormor eller katten — att läsa för en lyssnare ger en anledning.</li>
        <li><strong>Hela familjen läser.</strong> En kvart där alla läser sitt, även de vuxna.</li>
        <li><strong>Prata om boken.</strong> En fråga vid middagen räcker: ”Vad hände i din bok i dag?”</li>
      </ol>

      <h2>Så använder ni Lov-läget i Läxhjälp</h2>
      <p>
        Lov-läget är gjort för just det här: läxorna vilar, men en eller ett par små vanor finns
        kvar.
      </p>
      <ol>
        <li><strong>Starta Lov-läget.</strong> Du slår på det för barnet i veckovyn. De vanliga läxpåminnelserna tystnar och läxorna döljs.</li>
        <li><strong>Välj slutdatum.</strong> Sätt det till sista lovdagen, så vet alla hur länge målet gäller.</li>
        <li><strong>Lägg till ett läsmål.</strong> Välj ett mål i minuter per dag, till exempel ”Läs 15 minuter”, eller ett totalmål som ”Läs 2 böcker”. Barnet får välja emoji och färg.</li>
        <li><strong>Håll det till 1–3 mål.</strong> Läsning och kanske en sak till. Det är lov.</li>
        <li><strong>Fyll i varje dag.</strong> Barnet fyller själv i hur mycket det har läst, och ser sin svit av dagar växa.</li>
      </ol>

      <h3>Det som gör att det håller hela lovet</h3>
      <ul>
        <li><strong>Sviten och Lov-XP:</strong> varje ifylld dag ger poäng, och barnet ser i en översikt vilka dagar som blev av.</li>
        <li><strong>Veckosammanfattningen:</strong> varje vecka får ni en bild att skicka till mormor eller en kompis.</li>
        <li><strong>Medaljen när lovet är slut:</strong> brons, silver eller guld beroende på hur stor del av målet som nåddes. Guld kräver inte varje dag, så några lediga dagar ryms.</li>
      </ul>

      <h2>Om det rinner ut i sanden</h2>
      <ul>
        <li>Sänk målet i stället för att ge upp — tio minuter räknas också.</li>
        <li>Byt bok. Det är ingen skyldighet att läsa ut en tråkig bok på lovet.</li>
        <li>Läs tillsammans några dagar för att komma igång igen.</li>
        <li>Fler råd finns i guiden om att <Link to="/tips/motivation-laxor">motivera utan tjat</Link>.</li>
      </ul>

      <h2>När skolan börjar igen</h2>
      <p>
        Avsluta Lov-läget kvällen före skolstart, så kommer läxorna och påminnelserna tillbaka.
        Behåll gärna lässtunden på samma tid — då är steget till terminens läsläxa kort. Läs mer i
        guiderna om <Link to="/tips/laslaxa">läsläxan</Link> och{' '}
        <Link to="/tips/skolstart-rutiner">rutiner efter lovet</Link>.
      </p>

      <h2>Sammanfattning</h2>
      <p>
        Bestäm ett litet läsmål tillsammans, gör läsningen till en mysig del av lovdagen och följ
        den med Lov-läget, så att barnet ser sina framsteg. Då är läsningen i gång när terminen
        startar.
      </p>
    </SeoArticleLayout>
  );
}
