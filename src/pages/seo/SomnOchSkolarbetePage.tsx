import { Link } from '@/lib/router-compat';
import SeoArticleLayout, { FaqItem } from '@/components/SeoArticleLayout';

const related = [
  { path: '/tips/skolstart-rutiner', title: 'Morgon- och sovrutiner efter lovet' },
  { path: '/tips/skarmtid-och-laxor', title: 'Skärmtid och läxor — hitta en hållbar balans' },
  { path: '/tips/laxstress', title: 'Läxstress hos barn — så minskar ni den tillsammans' },
];

const faqItems: FaqItem[] = [
  {
    question: 'Hur mycket sömn behöver ett skolbarn?',
    answer:
      'Enligt Folkhälsomyndigheten behöver barn i åldern 6–12 år ungefär 9–11 timmar per dygn och ungdomar 13–17 år ungefär 8–10 timmar. Behovet är individuellt — det bästa tecknet är att barnet är utvilat och piggt på dagen.',
  },
  {
    question: 'Är det bättre att plugga sent eller gå och lägga sig?',
    answer:
      'Gå och lägg sig. Sömnen hjälper minnet och koncentrationen, så en trött kväll med boken ger lite. Lägg hellre ett kort pass på morgonen eller nästa eftermiddag.',
  },
  {
    question: 'När på dagen är det bäst att göra läxorna?',
    answer:
      'För de flesta barn fungerar det bra efter mellanmål och en stunds vila, tidigt på eftermiddagen eller kvällen. Undvik sista timmen före läggdags — då ska kroppen varva ner.',
  },
  {
    question: 'Ska mobilen ligga i sovrummet på natten?',
    answer:
      'Folkhälsomyndigheten råder att inte använda skärmar före läggdags och att lämna mobilen utanför sovrummet på natten. En laddplats i hallen eller köket för hela familjen gör regeln lättare att hålla.',
  },
];

export default function SomnOchSkolarbetePage() {
  return (
    <SeoArticleLayout
      title="Sömn, mat och rörelse — grunden för att orka med skolan"
      metaTitle="Sömn och skolarbete: så orkar barnet plugga hela terminen"
      slug="somn-och-skolarbete"
      metaDescription="Sömn, mat och rörelse avgör hur mycket barnet orkar i skolan. Så mycket sömn behövs per ålder, och så lägger ni upp eftermiddag och kväll under vårterminen."
      relatedArticles={related}
      toolParagraph="Läxhjälp lägger pluggpassen i korta block på cirka 20 minuter och sprider dem över veckan, så att läxorna ryms på eftermiddagen i stället för sent på kvällen."
      datePublished="2026-12-28"
      dateModified="2026-12-28"
      readingTimeMin={6}
      faqItems={faqItems}
    >
      <p>
        Januari och februari är mörka, och många barn är trötta långt innan läxorna kommer fram.
        Innan ni letar efter ny studieteknik lönar det sig att titta på grunden: sömn, mat och
        rörelse. Ett utvilat barn gör på tjugo minuter det som ett trött barn inte får gjort på en
        timme.
      </p>

      <h2>Så mycket sömn behöver barn</h2>
      <ul>
        <li><strong>6–12 år:</strong> ungefär 9–11 timmar per dygn.</li>
        <li><strong>13–17 år:</strong> ungefär 8–10 timmar per dygn.</li>
      </ul>
      <p>
        Siffrorna kommer från{' '}
        <a href="https://www.folkhalsomyndigheten.se/vara-amnesomraden/psykisk-halsa/forebyggande-och-framjande-arbete-inom-psykisk-halsa/god-somn-for-barn-och-unga/" target="_blank" rel="noopener noreferrer">Folkhälsomyndigheten</a>,
        som också påpekar att behovet är individuellt och ofta större i perioder när barnet
        utvecklas mycket, till exempel i puberteten. Sömnen har betydelse för bland annat minne,
        inlärning och koncentration.
      </p>

      <h3>Räkna baklänges från väckningen</h3>
      <p>
        Ska barnet upp klockan 06.45 och behöver tio timmars sömn, ska det sova klockan 20.45 —
        och då behöver kvällsrutinen börja runt 20.00. Gör uträkningen tillsammans med barnet. Den
        brukar säga mer än en regel.
      </p>

      <h2>Tecken på att barnet sover för lite</h2>
      <ul>
        <li>Svårt att komma upp, även efter en vanlig natt.</li>
        <li>Kort stubin och lätt till gråt på eftermiddagen.</li>
        <li>Läxor som brukar gå bra tar plötsligt dubbelt så lång tid.</li>
        <li>Somnar i bilen eller framför tv:n.</li>
        <li>Sover väldigt länge på helgen för att ta igen.</li>
      </ul>

      <h2>Kvällen: varva ner i samma ordning</h2>
      <ul>
        <li><strong>Samma tider</strong> på vardagarna — en regelbunden dygnsrytm gör det lättare att somna.</li>
        <li><strong>Skärmarna bort före läggdags</strong> och mobilen utanför sovrummet på natten.</li>
        <li><strong>Svalt, tyst och mörkt</strong> i sovrummet.</li>
        <li><strong>Inga drycker med koffein</strong> — det gäller också energidryck och cola för tonåringar.</li>
        <li><strong>Läxorna klara i god tid.</strong> Den sista timmen ska inte vara ett matteprov.</li>
      </ul>
      <p>
        Hur ni flyttar sovtiderna efter jullovet står i guiden om{' '}
        <Link to="/tips/skolstart-rutiner">morgon- och sovrutiner efter lovet</Link>.
      </p>

      <h2>Eftermiddagen: mat och paus före plugg</h2>
      <ol>
        <li><strong>Mellanmål direkt efter skolan.</strong> Ett hungrigt barn kan inte koncentrera sig. Smörgås, frukt, yoghurt — något som mättar.</li>
        <li><strong>En paus på 20–30 minuter.</strong> Hjärnan har arbetat hela dagen.</li>
        <li><strong>Sedan läxorna,</strong> i ett eller två korta pass med paus emellan.</li>
        <li><strong>Efter det: ledigt.</strong> När läxan är gjord tidigt blir resten av kvällen fri.</li>
      </ol>

      <h2>Frukosten räknas också</h2>
      <p>
        Det är långt mellan middag och skollunch. Ett barn som inte vill äta tidigt kan få något
        litet — ett glas mjölk, en banan, en smörgås i handen på vägen. Tonåringar som hoppar över
        frukosten orkar ofta märkbart mindre på förmiddagens lektioner.
      </p>

      <h2>Rörelse och dagsljus</h2>
      <ul>
        <li><strong>Ut en stund varje dag,</strong> helst när det är ljust. Dagsljus stärker kroppens dygnsrytm.</li>
        <li><strong>Rör på er före läxan.</strong> Tio minuters promenad, cykling hem från skolan eller en stund på studsmattan gör det lättare att sitta still sedan.</li>
        <li><strong>Rörelsepaus mellan passen.</strong> Res er upp, hämta vatten, hoppa tio gånger.</li>
      </ul>

      <h2>När läxorna krockar med läggdags</h2>
      <ul>
        <li><strong>Prioritera sömnen.</strong> Flytta läxan till morgonen eller nästa dag om det går.</li>
        <li><strong>Titta på veckan.</strong> Blir det sent flera kvällar ligger problemet i planeringen, inte i barnet. Se guiden om <Link to="/tips/veckoplanering-familj">familjens veckoplanering</Link>.</li>
        <li><strong>Prata med läraren</strong> om läxmängden regelbundet går ut över sömnen.</li>
      </ul>

      <h2>När ni behöver mer hjälp</h2>
      <p>
        Om barnet har svårt att somna eller är mycket trött under flera veckor trots goda rutiner,
        kontakta elevhälsan på skolan eller vårdcentralen. Den här guiden ger allmänna råd och
        ersätter inte en bedömning av vården.
      </p>

      <h2>Sammanfattning</h2>
      <p>
        Räkna ut läggtiden från väckningen, ge mellanmål och paus före läxan, gör pluggandet klart
        tidigt på kvällen och låt mobilen sova i ett annat rum. Med grunden på plats räcker korta
        pass längre — och barnet orkar hela vägen till sommarlovet.
      </p>
    </SeoArticleLayout>
  );
}
