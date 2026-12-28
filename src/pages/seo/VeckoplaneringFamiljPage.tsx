import { Link } from '@/lib/router-compat';
import SeoArticleLayout, { FaqItem } from '@/components/SeoArticleLayout';

const related = [
  { path: '/tips/laxplanering', title: 'Läxplanering — 7 smarta tips för föräldrar och barn' },
  { path: '/tips/laxrutin', title: 'Skapa en läxrutin som håller hela terminen' },
  { path: '/tips/skolmaterial-packlista', title: 'Skolmaterial & packlista inför terminsstarten' },
];

const faqItems: FaqItem[] = [
  {
    question: 'Hur lång tid tar en veckoplanering?',
    answer:
      'Ungefär en kvart när ni har kommit in i det. Första gångerna tar det lite längre, eftersom ni behöver samla ihop scheman och tider.',
  },
  {
    question: 'När är bästa tiden att planera veckan?',
    answer:
      'Söndag eftermiddag eller tidig kväll fungerar för de flesta — veckans läxor och tider är oftast kända, och det finns tid kvar att tvätta idrottskläder eller handla det som saknas.',
  },
  {
    question: 'Från vilken ålder kan barn vara med?',
    answer:
      'Från förskoleklass, på sin nivå. Ett yngre barn kan berätta vad som händer i veckan och packa sin väska. I mellanstadiet kan barnet själv lägga ut läxorna, och i högstadiet räcker det ofta att du stämmer av.',
  },
  {
    question: 'Vad gör vi när veckan spricker?',
    answer:
      'Flytta det som inte blev av till närmaste lediga dag och gå vidare. Planen är till för att ni ska se vad som finns kvar, inte för att allt ska gå exakt som tänkt.',
  },
];

export default function VeckoplaneringFamiljPage() {
  return (
    <SeoArticleLayout
      title="Veckoplanering för familjen — få koll på läxor, träningar och allt runt omkring"
      metaTitle="Veckoplanering för familjen: en kvart som ger koll på veckan"
      slug="veckoplanering-familj"
      metaDescription="En kvart på söndagen räcker: så planerar familjen veckans läxor, prov, träningar och packning — med barnet i förarsätet och utan stress på vardagskvällarna."
      relatedArticles={related}
      toolParagraph="I Läxhjälp ser hela familjen veckans läxor, prov och aktiviteter på samma ställe. Pluggcoachen tar hänsyn till träningar och fulla dagar när pluggpassen läggs ut, och packlistan påminner om vad som ska med."
      datePublished="2026-12-28"
      dateModified="2026-12-28"
      readingTimeMin={6}
      faqItems={faqItems}
    >
      <p>
        Det som gör vardagen stressig är sällan mängden läxor. Det är överraskningarna: provet som
        dyker upp på onsdagskvällen, idrottspåsen som ligger blöt i hallen, träningen som krockar
        med grupparbetet. En kort genomgång på söndagen tar bort de flesta av dem.
      </p>

      <h2>Söndagskvarten — steg för steg</h2>
      <ol>
        <li><strong>Samla veckans fasta tider.</strong> Skolschema, träningar, musiklektioner, fritids och vem som hämtar.</li>
        <li><strong>Lägg till det som är speciellt just den här veckan.</strong> Prov, inlämningar, utflykter, tandläkare, kalas.</li>
        <li><strong>Hitta de fulla dagarna.</strong> En dag med både träning och sen hemkomst är ingen läxdag. Markera den som ledig från plugg.</li>
        <li><strong>Lägg ut läxorna på de lugna dagarna.</strong> Börja med det som har närmast datum. Inför prov: flera korta pass på olika dagar.</li>
        <li><strong>Gå igenom vad som ska med.</strong> Idrottskläder, instrument, böcker som ska lämnas tillbaka, matsäck.</li>
        <li><strong>Bestäm vem som gör vad.</strong> Vem förhör glosorna på tisdag? Vem skjutsar på torsdag?</li>
      </ol>

      <h2>Låt barnet hålla i pennan</h2>
      <p>
        Planeringen fungerar bäst när barnet själv lägger ut sina uppgifter. Ställ frågor i stället
        för att ge svar: ”Vilken dag har du mest tid?” ”När vill du ha gjort klart det här?” Ett
        barn som har valt tisdag själv protesterar mindre när tisdagen kommer.
      </p>
      <ul>
        <li><strong>Lågstadiet:</strong> barnet berättar vad som händer i veckan, du skriver.</li>
        <li><strong>Mellanstadiet:</strong> barnet lägger ut läxorna, du frågar om något saknas.</li>
        <li><strong>Högstadiet:</strong> barnet planerar själv, du stämmer av i fem minuter.</li>
      </ul>

      <h2>Tre saker som ska finnas i varje vecka</h2>
      <ul>
        <li><strong>En reservdag.</strong> Lämna en kväll tom för det som inte blev av.</li>
        <li><strong>En helt ledig kväll.</strong> Ingen läxa, ingen träning.</li>
        <li><strong>Luft före prov.</strong> Sista passet före ett prov ska vara repetition, inte första gången barnet öppnar boken.</li>
      </ul>

      <h2>En kort avstämning mitt i veckan</h2>
      <p>
        Onsdag är en bra dag att titta på planen i två minuter. Har något tillkommit? Har något
        blivit kvar? Flytta det till reservdagen i stället för att trycka in det samma kväll.
      </p>

      <h2>Kvällen före: fem minuter som räddar morgonen</h2>
      <ul>
        <li>Packa väskan och ställ den vid dörren.</li>
        <li>Lägg fram kläder — och idrottskläder om det är idrott.</li>
        <li>Titta på morgondagen: är det något som ska lämnas in eller tas med?</li>
      </ul>
      <p>
        Mer om packningen finns i guiden om{' '}
        <Link to="/tips/skolmaterial-packlista">skolmaterial och packlista</Link>, och om
        morgonen i guiden om <Link to="/tips/skolstart-rutiner">rutiner efter lovet</Link>.
      </p>

      <h2>Papper, kalender eller app?</h2>
      <ul>
        <li><strong>Papper på kylskåpet</strong> syns för alla men uppdateras sällan mitt i veckan.</li>
        <li><strong>Delad kalender</strong> är bra för tider, men läxor och packning får sällan plats.</li>
        <li><strong>En app för läxor</strong> samlar läxor, prov, aktiviteter och packlista och kan påminna barnet. Mer om olika sätt finns i guiden om <Link to="/tips/laxloggen">läxloggen</Link>.</li>
      </ul>
      <p>Välj det som ni faktiskt kommer att titta på — det är viktigare än vilket verktyg det är.</p>

      <h2>När det inte blir av</h2>
      <ul>
        <li><strong>Missad söndag:</strong> gör en femminutersversion på måndag morgon — bara prov, inlämningar och fulla dagar.</li>
        <li><strong>För full vecka:</strong> stryk något. Fråga läraren om en läxa kan skjutas upp hellre än att barnet sitter sent tre kvällar i rad.</li>
        <li><strong>Barnet vill inte vara med:</strong> korta ner till det viktigaste och låt barnet välja tid och plats för genomgången.</li>
      </ul>

      <h2>Sammanfattning</h2>
      <p>
        En kvart på söndagen: fasta tider, veckans särskilda händelser, läxorna på de lugna dagarna
        och vad som ska med. Lägg till en reservdag och en avstämning på onsdagen, så slipper ni de
        flesta överraskningarna. Vill ni gå djupare i själva läxorna finns guiden om{' '}
        <Link to="/tips/laxplanering">läxplanering</Link>.
      </p>
    </SeoArticleLayout>
  );
}
