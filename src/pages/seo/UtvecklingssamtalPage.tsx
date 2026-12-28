import { Link } from '@/lib/router-compat';
import SeoArticleLayout, { FaqItem } from '@/components/SeoArticleLayout';

const related = [
  { path: '/tips/mal-for-terminen', title: 'Sätt mål för terminen tillsammans med ditt barn' },
  { path: '/tips/hoja-betygen', title: 'Höja betygen på vårterminen — så hjälper du ditt barn' },
  { path: '/tips/laxhjalp-hemma', title: 'Läxhjälp hemma — komplett guide för föräldrar' },
];

const faqItems: FaqItem[] = [
  {
    question: 'Hur ofta är det utvecklingssamtal?',
    answer:
      'I grundskolan ska eleven, läraren och vårdnadshavaren ha ett utvecklingssamtal minst en gång per termin.',
  },
  {
    question: 'Ska barnet vara med på utvecklingssamtalet?',
    answer:
      'Ja. Samtalet handlar om barnets lärande och hålls med eleven, läraren och vårdnadshavaren tillsammans. På många skolor leder eleven själv delar av samtalet.',
  },
  {
    question: 'Vad är en IUP?',
    answer:
      'En skriftlig individuell utvecklingsplan. I de årskurser där betyg inte sätts skriver läraren en sådan en gång per läsår, i samband med ett av utvecklingssamtalen. Den innehåller omdömen om elevens kunskaper och vad som behövs framåt.',
  },
  {
    question: 'Vad gör jag om jag inte håller med läraren?',
    answer:
      'Be om konkreta exempel och fråga vad läraren har sett. Berätta hur det ser ut hemma. Räcker inte tiden, be om ett nytt samtal — och går ni inte vidare kan ni vända er till rektorn.',
  },
];

export default function UtvecklingssamtalPage() {
  return (
    <SeoArticleLayout
      title="Utvecklingssamtalet — så förbereder ni er och följer upp"
      metaTitle="Utvecklingssamtal: frågor att ställa och hur ni följer upp"
      slug="utvecklingssamtal"
      metaDescription="Få ut mer av utvecklingssamtalet: så förbereder du dig och barnet, tolv bra frågor till läraren och hur ni gör om det som sades till en plan hemma."
      relatedArticles={related}
      toolParagraph="Det ni kommer överens om på samtalet — till exempel lästräning fyra dagar i veckan — kan läggas in i Läxhjälp som en återkommande uppgift, så att det syns i barnets vecka och inte stannar på ett papper."
      datePublished="2026-12-28"
      dateModified="2026-12-28"
      readingTimeMin={6}
      faqItems={faqItems}
    >
      <p>
        Utvecklingssamtalet är ofta tjugo till trettio minuter — och det enda tillfället under
        terminen då du, barnet och läraren pratar ostört om hur det går. Med lite förberedelse går
        ni därifrån med något att göra, inte bara en känsla av att ”det går väl bra”.
      </p>

      <h2>Vad utvecklingssamtalet är</h2>
      <ul>
        <li><strong>Minst en gång per termin</strong> i grundskolan, med eleven, läraren och vårdnadshavaren.</li>
        <li><strong>Både kunskaper och trivsel.</strong> Samtalet ska handla om hur elevens kunskapsutveckling och sociala utveckling bäst kan stödjas.</li>
        <li><strong>Skriftlig plan i årskurser utan betyg.</strong> Där skriver läraren en individuell utvecklingsplan (IUP) en gång per läsår.</li>
      </ul>
      <p>
        Reglerna beskrivs hos{' '}
        <a href="https://www.skolverket.se/styrning-och-ansvar/regler-och-ansvar/ansvar-i-skolfragor/utvecklingssamtal-och-skriftlig-individuell-utvecklingsplan-iup" target="_blank" rel="noopener noreferrer">Skolverket</a>.
      </p>

      <h2>Före samtalet: förbered barnet</h2>
      <p>Prata en stund hemma några dagar innan. Tre frågor räcker:</p>
      <ul>
        <li>Vad är du mest nöjd med i skolan just nu?</li>
        <li>Vad är svårast eller tråkigast?</li>
        <li>Är det något du vill att jag tar upp — eller <em>inte</em> tar upp?</li>
      </ul>
      <p>
        Den sista frågan är viktig. Barn som vet vad som ska sägas vågar delta mer i samtalet.
      </p>

      <h2>Före samtalet: förbered dig själv</h2>
      <ul>
        <li>Läs det skolan har skickat ut i förväg — omdömen, betyg eller underlag.</li>
        <li>Skriv ner högst tre saker du vill få svar på. Tiden räcker inte till fler.</li>
        <li>Tänk efter vad läraren behöver veta hemifrån: hur läxorna går, hur barnet mår, om något har förändrats.</li>
      </ul>

      <h2>Tolv bra frågor till läraren</h2>
      <h3>Om kunskaperna</h3>
      <ol>
        <li>Vad kan mitt barn bra just nu?</li>
        <li>Vad är nästa steg i svenska, matematik och engelska?</li>
        <li>Finns det något ämne där du är orolig?</li>
        <li>Vad kan vi träna på hemma — och hur ofta är lagom?</li>
      </ol>
      <h3>Om arbetet i klassrummet</h3>
      <ol start={5}>
        <li>Hur kommer mitt barn igång med uppgifter?</li>
        <li>Vågar hen fråga när något är svårt?</li>
        <li>Blir uppgifterna klara och inlämnade i tid?</li>
        <li>Vad gör skolan om det behövs extra stöd?</li>
      </ol>
      <h3>Om trivseln</h3>
      <ol start={9}>
        <li>Hur har mitt barn det på rasterna?</li>
        <li>Vilka brukar hen vara med?</li>
        <li>Hur fungerar arbetsron i klassen?</li>
        <li>Finns det något du undrar över som vi kan berätta om hemifrån?</li>
      </ol>

      <h2>Under samtalet</h2>
      <ul>
        <li><strong>Låt barnet prata först.</strong> Vänta ut tystnaden i stället för att svara åt barnet.</li>
        <li><strong>Be om exempel.</strong> ”Kan du visa en uppgift där det syns?” säger mer än ett omdöme.</li>
        <li><strong>Avsluta med en överenskommelse.</strong> Två eller tre punkter: vad barnet gör, vad skolan gör och vad ni gör hemma.</li>
        <li><strong>Skriv ner punkterna</strong> innan ni går, eller be att få dem skriftligt.</li>
      </ul>

      <h2>Efter samtalet: gör något av det</h2>
      <p>
        Det är här de flesta samtal tappar sin verkan. Gör om överenskommelsen till något som syns i
        vardagen samma kväll:
      </p>
      <ul>
        <li><strong>En vana per punkt.</strong> ”Träna läsflyt” blir ”läsa högt tio minuter efter middagen, måndag till torsdag”.</li>
        <li><strong>Bestäm när ni stämmer av.</strong> Om fyra veckor: har det blivit av, och märks det någon skillnad?</li>
        <li><strong>Hör av er till läraren</strong> om ni inte ser någon förändring. Vänta inte till nästa termins samtal.</li>
      </ul>
      <p>
        Hur ni formulerar vanorna kan ni läsa om i guiden om att{' '}
        <Link to="/tips/mal-for-terminen">sätta mål för terminen</Link>.
      </p>

      <h2>Om samtalet blir jobbigt</h2>
      <ul>
        <li>Ta emot det som sägs utan att försvara eller skälla inför barnet.</li>
        <li>Fråga vad läraren har sett, och när.</li>
        <li>Be om ett uppföljande samtal utan barnet om det behövs.</li>
        <li>Prata med barnet efteråt: ”Hur kändes det där för dig?”</li>
      </ul>

      <h2>Sammanfattning</h2>
      <p>
        Förbered barnet med tre frågor, ta med högst tre egna, gå därifrån med en kort
        överenskommelse och gör om den till vanor samma kväll. Då blir utvecklingssamtalet början
        på något i stället för en avprickad punkt.
      </p>
    </SeoArticleLayout>
  );
}
