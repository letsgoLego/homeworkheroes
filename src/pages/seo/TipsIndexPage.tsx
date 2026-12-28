import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, BookOpen, Calendar, Brain, Clock, Heart, NotebookPen, Sparkles, Users, Home, GraduationCap, Languages, Calculator, Smartphone, Zap, BookText, Award, ClipboardList, Sunrise, Backpack } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { Button } from '@/components/ui/button';

interface Article {
  path: string;
  title: string;
  description: string;
  icon: any;
  color: string;
  category: string;
}

const ARTICLES: Article[] = [
  // Planering & rutiner
  { path: '/tips/planera-laxor-foraldrar', title: 'Vikten av att planera läxor — och hur du som förälder hjälper', description: 'Varför planering minskar läxstress, vad forskningen säger och fem konkreta steg per ålder.', icon: Calendar, color: 'bg-primary/10 text-primary', category: 'Planering' },
  { path: '/tips/laxplanering', title: 'Läxplanering: 7 tips för en strukturerad vecka', description: 'Lär dig hur du planerar veckans läxor smart så att stressen minskar och inget glöms bort.', icon: Calendar, color: 'bg-primary/10 text-primary', category: 'Planering' },
  { path: '/tips/laxloggen', title: 'Läxloggen — så skapar ni en som funkar', description: 'Papper eller digital läxlogg? Vad ni ska logga, hur ofta ni går igenom den och hur barnet tar över.', icon: NotebookPen, color: 'bg-primary/10 text-primary', category: 'Planering' },
  { path: '/tips/veckoplanering-familj', title: 'Veckoplanering för familjen', description: 'En kvart på söndagen: läxor, prov, träningar och packning på plats — med barnet i förarsätet.', icon: Users, color: 'bg-primary/10 text-primary', category: 'Planering' },
  { path: '/tips/laxrutin', title: 'Skapa en läxrutin som håller hela terminen', description: 'Steg-för-steg-guide för att bygga en hållbar läxrutin som passar familjens vardag.', icon: BookOpen, color: 'bg-success/10 text-success', category: 'Rutiner' },

  // Terminsstart
  { path: '/tips/terminsstart-checklista', title: 'Terminsstart: checklista för föräldrar', description: 'Steg-för-steg inför skolstart — sovtider, material, scheman, läxrutin och en lugn första vecka.', icon: ClipboardList, color: 'bg-primary/10 text-primary', category: 'Terminsstart' },
  { path: '/tips/mal-for-terminen', title: 'Sätt mål för terminen med ditt barn', description: 'Ett till tre mål, en vana per mål, exempel per stadium och en enkel uppföljning.', icon: Sparkles, color: 'bg-celebration/15 text-celebration-foreground', category: 'Terminsstart' },
  { path: '/tips/skolstart-rutiner', title: 'Morgon- och sovrutiner efter lovet', description: 'Dag-för-dag-plan för att ställa om sovtiderna och bygga morgonrutiner som håller.', icon: Sunrise, color: 'bg-amber-500/10 text-amber-600', category: 'Terminsstart' },
  { path: '/tips/skolmaterial-packlista', title: 'Skolmaterial & packlista inför terminsstarten', description: 'Vad barnet faktiskt behöver, vad skolan står för och så packar barnet själv.', icon: Backpack, color: 'bg-sky-500/10 text-sky-600', category: 'Terminsstart' },

  // Studieteknik
  { path: '/tips/studieteknik-barn', title: 'Studieteknik för barn – metoder som faktiskt fungerar', description: 'Beprövade studietekniker anpassade för barn i grundskolan, från lågstadiet till högstadiet.', icon: Brain, color: 'bg-accent/10 text-accent', category: 'Studieteknik' },
  { path: '/tips/hogstadiet-studieteknik', title: 'Studieteknik för högstadiet (åk 7–9)', description: 'Active recall, spaced repetition och planering inför nationella prov.', icon: Award, color: 'bg-indigo-500/10 text-indigo-500', category: 'Studieteknik' },
  { path: '/tips/hoja-betygen', title: 'Höja betygen på vårterminen', description: 'Sex steg för föräldrar: ta reda på läget, välj rätt ämnen, plugga i korta pass och följ upp.', icon: GraduationCap, color: 'bg-blue-500/10 text-blue-500', category: 'Studieteknik' },

  // Per ämne
  { path: '/tips/lara-sig-klockan', title: 'Lära barnet klockan — steg-för-steg-guide', description: 'När barn lär sig klockan, om analog eller digital först, konkreta övningar per steg och vanliga hinder.', icon: Clock, color: 'bg-violet-500/10 text-violet-600', category: 'Per ämne' },
  { path: '/tips/lasforstaelse-barn', title: 'Läsförståelse hos barn (åk 1–6)', description: 'Träna läsförståelse hemma med 7 enkla övningar och tips på böcker per åldersgrupp.', icon: BookText, color: 'bg-emerald-500/10 text-emerald-600', category: 'Per ämne' },
  { path: '/tips/matematik-hjalp-barn', title: 'Hjälpa barn med matte — utan att ta över', description: 'Strategier per årskurs för matteläxor, vanliga föräldrafällor och verktyg som hjälper.', icon: Calculator, color: 'bg-orange-500/10 text-orange-500', category: 'Per ämne' },
  { path: '/tips/engelska-glosor', title: 'Engelska glosor — effektiv pluggteknik', description: 'Spaced repetition, appar och tekniker som gör att glosorna faktiskt fastnar.', icon: Languages, color: 'bg-cyan-500/10 text-cyan-600', category: 'Per ämne' },
  { path: '/tips/laxforhor', title: 'Läxförhör hemma — så förhör du rätt', description: 'Glosförhör, engelska och SO/NO: hur du förhör barnet, hur ofta och vad du gör när det inte sitter.', icon: Languages, color: 'bg-cyan-500/10 text-cyan-600', category: 'Per ämne' },
  { path: '/tips/multiplikationstabellen', title: 'Lära sig multiplikationstabellen', description: 'Rätt ordning på tabellerna, knep för de svåra talen och en veckoplan med korta pass.', icon: Calculator, color: 'bg-orange-500/10 text-orange-500', category: 'Per ämne' },
  { path: '/tips/laslaxa', title: 'Läsläxan — så får ni den att fungera', description: 'Hur länge, hur ofta, vad du gör när barnet läser fel och vad ni pratar om efteråt.', icon: BookText, color: 'bg-emerald-500/10 text-emerald-600', category: 'Per ämne' },
  { path: '/tips/lasning-jullovet', title: 'Läsning på jullovet', description: 'Ett lagom läsmål, tio enkla idéer och hur ni följer läsningen med Lov-läget i appen.', icon: BookText, color: 'bg-emerald-500/10 text-emerald-600', category: 'Per ämne' },
  { path: '/tips/nationella-prov', title: 'Nationella prov i åk 3, 6 och 9', description: 'Ämnen, datum läsåret 2026/27, vad provet betyder för betyget och hur ni förbereder er hemma.', icon: Award, color: 'bg-indigo-500/10 text-indigo-500', category: 'Per ämne' },

  // Per åldersgrupp
  { path: '/tips/laxor-arskurs-1-3', title: 'Läxor i åk 1–3 — komplett guide för lågstadiet', description: 'Allt om läsläxor, mattetabeller, glosor och rutiner i lågstadiet.', icon: BookOpen, color: 'bg-pink-500/10 text-pink-500', category: 'Per åldersgrupp' },
  { path: '/tips/laxor-arskurs-4-6', title: 'Läxor i åk 4–6 — komplett guide för mellanstadiet', description: 'Planering, prov, självständighet och föräldrarollen i mellanstadiet.', icon: BookOpen, color: 'bg-purple-500/10 text-purple-500', category: 'Per åldersgrupp' },
  { path: '/tips/tonaringar-laxor', title: 'Tonåringar och läxor – stötta utan att kontrollera', description: 'Hitta balansen mellan frihet och stöd för din tonåring på högstadiet och gymnasiet.', icon: GraduationCap, color: 'bg-blue-500/10 text-blue-500', category: 'Per åldersgrupp' },

  // Välmående & motivation
  { path: '/tips/laxstress', title: 'Läxstress hos barn – så hjälper du barnet att slappna av', description: 'Igenkänn tecken på läxstress och få konkreta verktyg för att minska pressen i hemmet.', icon: Heart, color: 'bg-rose-500/10 text-rose-500', category: 'Välmående' },
  { path: '/tips/motivation-laxor', title: 'Motivera barn till läxor – utan tjat', description: 'Praktiska strategier för att skapa inre motivation och göra läxorna positiva.', icon: Sparkles, color: 'bg-celebration/15 text-celebration-foreground', category: 'Motivation' },
  { path: '/tips/adhd-laxor', title: 'Läxor med ADHD — strategier som fungerar', description: 'Anpassningar, rutiner och samarbete med skolan för barn med koncentrationssvårigheter.', icon: Zap, color: 'bg-yellow-500/10 text-yellow-600', category: 'Välmående' },
  { path: '/tips/skarmtid-och-laxor', title: 'Skärmtid och läxor — hitta en hållbar balans', description: 'Riktlinjer per ålder, praktiska överenskommelser och appar som hjälper.', icon: Smartphone, color: 'bg-teal-500/10 text-teal-600', category: 'Välmående' },
  { path: '/tips/somn-och-skolarbete', title: 'Sömn, mat och rörelse — orka med skolan', description: 'Så mycket sömn behövs per ålder, och så lägger ni upp eftermiddag och kväll.', icon: Heart, color: 'bg-rose-500/10 text-rose-500', category: 'Välmående' },

  // Föräldraroll
  { path: '/tips/laxhjalp-hemma', title: 'Läxhjälp hemma – så blir du den bästa läxcoachen', description: 'Konkreta tips för hur du som förälder kan vägleda utan att ta över ansvaret.', icon: Home, color: 'bg-amber-500/10 text-amber-600', category: 'Föräldraroll' },
  { path: '/tips/utvecklingssamtal', title: 'Utvecklingssamtalet — förbered och följ upp', description: 'Tolv bra frågor till läraren och hur ni gör om samtalet till en plan hemma.', icon: Users, color: 'bg-amber-500/10 text-amber-600', category: 'Föräldraroll' },
];

const CATEGORIES = ['Terminsstart', 'Planering', 'Rutiner', 'Studieteknik', 'Per ämne', 'Per åldersgrupp', 'Välmående', 'Motivation', 'Föräldraroll'];

const CATEGORY_INTROS: Record<string, string> = {
  Terminsstart: 'Inför skolstart eller terminsstart: checklistor, rutiner och packlistor som ger en lugn start.',
  Planering: 'Hur ni planerar veckans läxor, delar upp stora uppgifter och håller koll på deadlines — utan stress.',
  Rutiner: 'Fasta läxtider och rutiner som gör att pluggandet sker av sig självt, utan förhandling varje dag.',
  Studieteknik: 'Beprövade metoder — testbaserat lärande, spridd repetition och planering inför prov.',
  'Per ämne': 'Konkreta strategier per skolämne: klockan, läsförståelse, matte och engelska glosor.',
  'Per åldersgrupp': 'Vad som är rimligt och vad som funkar, från lågstadiets första läsläxa till gymnasiets tentor.',
  Välmående: 'När läxorna tar för mycket plats: stress, skärmtid och koncentrationssvårigheter.',
  Motivation: 'Hur du skapar inre motivation och gör läxandet till något barnet själv vill lyckas med.',
  Föräldraroll: 'Din roll som läxcoach: stötta, uppmuntra och släppa taget i rätt ordning.',
};

export default function TipsIndexPage() {
  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Hjälp med läxor 2026 — 31 gratis guider för föräldrar</title>
        <meta name="description" content="Gratis hjälp med läxor: guider per årskurs, läxförhör, glosor, klockan, matte, ADHD och studieteknik. Konkreta tips du kan använda redan i kväll." />
        <link rel="canonical" href="https://laxhjalp.app/tips" />
        <meta property="og:title" content="Tips & guider om läxor och studieteknik" />
        <meta property="og:description" content="Praktiska, fördjupande guider om läxor, studieteknik och välmående — för svenska familjer." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://laxhjalp.app/tips" />
        <script type="application/ld+json">{JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'Tips & guider om läxor och studieteknik',
          url: 'https://laxhjalp.app/tips',
          inLanguage: 'sv-SE',
          publisher: { '@type': 'Organization', name: 'Läxhjälp', url: 'https://laxhjalp.app' },
        })}</script>
      </Helmet>
      <nav className="sticky top-0 z-50 bg-background/90 backdrop-blur-lg border-b border-border">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          <Link to="/landing" className="flex items-center gap-2">
            <Button variant="ghost" size="icon" aria-label="Tillbaka till startsidan">
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="flex items-center gap-2">
              <span className="text-2xl">📚</span>
              <span className="font-bold text-foreground">Läxhjälp</span>
            </div>
          </Link>
          <Link to="/auth">
            <Button size="sm" className="rounded-full font-bold">Kom igång</Button>
          </Link>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12 sm:mb-16"
        >
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-1.5 rounded-full text-sm font-bold mb-4">
            <BookOpen className="w-4 h-4" />
            Tips & guider
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-foreground mb-4">
            Hjälp med läxor — gratis guider för föräldrar
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            31 fördjupande guider för svenska familjer — från lågstadiets första läsläxor till
            högstadiets nationella prov.
          </p>
          <div className="max-w-2xl mx-auto mt-6 text-left bg-card border border-border rounded-2xl p-5">
            <p className="font-bold text-foreground mb-2">Kort svar: så hjälper du barnet med läxorna</p>
            <ol className="list-decimal pl-5 space-y-1 text-muted-foreground text-sm sm:text-base">
              <li>Ha en fast läxtid och plats varje vardag.</li>
              <li>Planera veckan i förväg — sprid ut pluggandet inför prov i korta pass på ca 20 minuter.</li>
              <li>Förhör i stället för att läsa igen — det är det som får kunskapen att fastna.</li>
              <li>Stötta, men låt barnet göra jobbet själv.</li>
            </ol>
            <p className="text-sm text-muted-foreground mt-3">
              Börja med guiden för ditt barns <Link to="/tips/laxor-arskurs-1-3" className="text-primary font-semibold">årskurs 1–3</Link>, <Link to="/tips/laxor-arskurs-4-6" className="text-primary font-semibold">årskurs 4–6</Link> eller <Link to="/tips/hogstadiet-studieteknik" className="text-primary font-semibold">högstadiet</Link>.
            </p>
          </div>
        </motion.div>

        {/* Editorial intro */}
        <section className="max-w-3xl mx-auto mb-14 prose prose-sm sm:prose-base dark:prose-invert prose-headings:text-foreground prose-p:text-muted-foreground">
          <h2>Varför finns Läxhjälps guider?</h2>
          <p>
            Vi bygger en app som hjälper familjer att hantera läxor utan stress. När vi pratar
            med föräldrar märker vi att verktyget bara är halva problemet — den andra halvan är
            <em> hur man faktiskt hjälper sitt barn med läxor</em>. Det finns gott om svar på nätet,
            men många är amerikanska, kommersiella eller saknar konkreta exempel.
          </p>
          <p>
            Våra guider är skrivna av Läxhjälp-redaktionen, ett svenskt team som arbetar med
            föräldrar, lärare och elever varje dag. Vi baserar råden på det vi själva ser
            fungera i verkligheten, kompletterat med öppna källor från Skolverket, Karolinska
            Institutet, 1177 och BRIS. Vi tar inga pengar för länkar eller omnämnanden — om vi
            tipsar om en bok eller en app är det för att vi själva använt den.
          </p>
          <p>
            Vi uppdaterar guiderna när nya forskningsrön kommer eller när vi själva lärt oss
            något nytt. Senast uppdaterade artiklar har datum i sidhuvudet.
          </p>
        </section>

        {/* Categorized articles */}
        {CATEGORIES.map((cat) => {
          const inCat = ARTICLES.filter((a) => a.category === cat);
          if (inCat.length === 0) return null;
          return (
            <section key={cat} className="mb-12">
              <h2 className="text-xl sm:text-2xl font-bold text-foreground mb-2">{cat}</h2>
              {CATEGORY_INTROS[cat] && (
                <p className="text-sm sm:text-base text-muted-foreground mb-4 max-w-3xl">{CATEGORY_INTROS[cat]}</p>
              )}
              <div className="grid sm:grid-cols-2 gap-5 sm:gap-6">
                {inCat.map((article) => (
                  <Link
                    key={article.path}
                    to={article.path}
                    className="group block h-full p-6 rounded-2xl bg-card border border-border hover:border-primary/40 hover:shadow-elevated transition-all"
                  >
                    <div className="flex items-start gap-4">
                      <div className={`w-12 h-12 rounded-xl ${article.color} flex items-center justify-center flex-shrink-0`}>
                        <article.icon className="w-6 h-6" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                          {article.category}
                        </span>
                        <h3 className="text-lg sm:text-xl font-bold text-foreground mt-1 mb-2 group-hover:text-primary transition-colors">
                          {article.title}
                        </h3>
                        <p className="text-sm text-muted-foreground line-clamp-3">
                          {article.description}
                        </p>
                        <div className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary opacity-80 group-hover:opacity-100 transition-opacity">
                          Läs guiden
                          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          );
        })}

        {/* CTA */}
        <div className="mt-16 p-8 sm:p-10 rounded-3xl bg-primary/10 border border-primary/20 text-center">
          <Users className="w-10 h-10 text-primary mx-auto mb-3" />
          <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground mb-3">
            Vill du också ha koll på läxorna?
          </h2>
          <p className="text-muted-foreground mb-6 max-w-xl mx-auto">
            Läxhjälp hjälper hela familjen att planera, prioritera och fira avklarade läxor — helt gratis att komma igång.
          </p>
          <Link to="/auth">
            <Button size="lg" className="rounded-full gap-2 font-bold shadow-glow-primary">
              Skapa konto gratis <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </main>

      <footer className="border-t border-border py-8 mt-8">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 text-sm text-muted-foreground">
          <Link to="/landing" className="hover:text-primary transition-colors">← Tillbaka till startsidan</Link>
          <div className="flex gap-4">
            <Link to="/om-oss" className="hover:text-primary transition-colors">Om oss</Link>
            <Link to="/privacy" className="hover:text-primary transition-colors">Integritetspolicy</Link>
            <Link to="/terms" className="hover:text-primary transition-colors">Villkor</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
