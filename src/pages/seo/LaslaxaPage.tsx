import { Link } from '@/lib/router-compat';
import SeoArticleLayout, { FaqItem } from '@/components/SeoArticleLayout';

const related = [
  { path: '/tips/lasforstaelse-barn', title: 'Läsförståelse hos barn (åk 1–6)' },
  { path: '/tips/laxor-arskurs-1-3', title: 'Läxor i åk 1–3 — guide för lågstadiet' },
  { path: '/tips/laxrutin', title: 'Skapa en läxrutin som håller hela terminen' },
];

const faqItems: FaqItem[] = [
  {
    question: 'Hur länge ska man läsa läsläxan varje dag?',
    answer:
      'Följ lärarens instruktion i första hand. För de yngsta brukar 10–15 minuter räcka. Det viktiga är att det blir av ofta — en kort stund de flesta dagar ger mer än en lång stund en gång i veckan.',
  },
  {
    question: 'Ska jag rätta när barnet läser fel?',
    answer:
      'Vänta en stund först — ofta rättar barnet sig självt. Rätta bara det som ändrar betydelsen, och säg ordet lugnt utan att göra en sak av det. För många avbrott gör att barnet tappar både flyt och lust.',
  },
  {
    question: 'Vad gör jag när barnet vägrar läsa läsläxan?',
    answer:
      'Korta ner stunden, läs varannan sida eller varannan mening och välj en tid då barnet inte är trött eller hungrigt. Hjälper det inte efter ett par veckor: berätta för läraren, som kan byta bok eller nivå.',
  },
  {
    question: 'Räcker det att barnet läser tyst?',
    answer:
      'I början behöver barnet läsa högt, så att du hör om orden blir rätt. När läsningen flyter kan en del av läxan läsas tyst, om ni pratar om texten efteråt.',
  },
];

export default function LaslaxaPage() {
  return (
    <SeoArticleLayout
      title="Läsläxan — så får ni den att fungera hemma"
      metaTitle="Läsläxa: så får ni läsläxan att fungera hemma"
      slug="laslaxa"
      metaDescription="Så gör ni läsläxan till en lugn stund: hur länge, hur ofta, vad du gör när barnet läser fel och vad ni kan prata om efteråt. Guide för föräldrar i lågstadiet."
      relatedArticles={related}
      toolParagraph="I Läxhjälp kan läsläxan ligga som en återkommande uppgift de dagar ni har valt, så att barnet ser den i sin dagsvy och får bocka av den."
      datePublished="2026-12-15"
      dateModified="2026-12-15"
      readingTimeMin={6}
      faqItems={faqItems}
    >
      <p>
        Läsläxan är ofta barnets allra första läxa, och den följer med genom hela lågstadiet. Den
        är också den läxa där du som förälder gör störst skillnad — inte genom att kunna något
        särskilt, utan genom att sitta bredvid och lyssna.
      </p>

      <h2>Vad läsläxan är till för</h2>
      <p>
        Läsläxan tränar två saker: att få orden rätt och i jämn takt, och att förstå vad texten
        handlar om. I början går nästan all kraft åt till det första. Därför läser barnet ofta samma
        text flera gånger under veckan — varje omläsning gör att mer kraft blir över till att
        förstå.
      </p>

      <h2>Hitta en fast tid</h2>
      <ul>
        <li>Välj en stund då barnet inte är hungrigt eller trött — för många fungerar det bättre efter mellanmålet än sent på kvällen.</li>
        <li>Ha samma plats varje gång: soffan, sängen eller köksbordet.</li>
        <li>Lägg läsningen på samma ställe i vardagen varje dag, så slipper ni förhandla om den.</li>
        <li>Fler råd finns i guiden om <Link to="/tips/laxrutin">läxrutiner</Link>.</li>
      </ul>

      <h2>Så gör ni under själva läsningen</h2>
      <ol>
        <li><strong>Titta på texten först.</strong> Läs rubriken och titta på bilderna. Vad tror barnet att det handlar om?</li>
        <li><strong>Barnet läser högt, du lyssnar.</strong> Sitt så att du ser texten.</li>
        <li><strong>Vänta vid svåra ord.</strong> Ge barnet några sekunder. Hjälp sedan till med början av ordet, eller säg hela.</li>
        <li><strong>Läs om.</strong> Samma text nästa dag går fortare, och det märker barnet självt.</li>
        <li><strong>Prata en minut efteråt.</strong> En eller två frågor räcker.</li>
      </ol>

      <h2>Frågor att ställa efter läsningen</h2>
      <ul>
        <li>Vad hände i texten?</li>
        <li>Varför gjorde hon så, tror du?</li>
        <li>Fanns det något ord du inte kände igen?</li>
        <li>Vad tror du händer sedan?</li>
      </ul>
      <p>
        Fler övningar finns i guiden om <Link to="/tips/lasforstaelse-barn">läsförståelse</Link>.
      </p>

      <h2>När det tar emot</h2>
      <ul>
        <li><strong>Dela på läsningen.</strong> Läs varannan mening eller varannan sida.</li>
        <li><strong>Korta ner.</strong> Fem bra minuter är bättre än femton med bråk.</li>
        <li><strong>Läs texten för barnet först.</strong> Då vet barnet vad den handlar om och kan lägga kraften på orden.</li>
        <li><strong>Beröm det som går framåt.</strong> ”Det ordet kunde du inte i måndags.”</li>
        <li><strong>Berätta för läraren</strong> om texten är för svår eller för lätt. Det går nästan alltid att byta.</li>
      </ul>

      <h2>Läs högt för barnet också</h2>
      <p>
        Läsläxan ersätter inte högläsningen. När du läser högt får barnet höra berättelser och ord
        som är svårare än dem det klarar att läsa själv — och läsning får fortsätta vara något
        mysigt, inte bara en läxa.
      </p>

      <h2>När ska ni kontakta läraren?</h2>
      <p>
        Hör av dig om barnet gissar sig fram i stället för att läsa orden, om läsningen inte har
        blivit lättare på flera veckor eller om varje lässtund slutar i konflikt. Läraren ser
        barnet läsa i skolan och kan avgöra om något behöver ändras.
      </p>

      <h2>Sammanfattning</h2>
      <p>
        En fast tid, en kort stund, samma text flera gånger och ett litet samtal efteråt — mer än
        så behövs inte för att läsläxan ska fungera. Se även guiden om{' '}
        <Link to="/tips/laxor-arskurs-1-3">läxor i årskurs 1–3</Link>.
      </p>
    </SeoArticleLayout>
  );
}
