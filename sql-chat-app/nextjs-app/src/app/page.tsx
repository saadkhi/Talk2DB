"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { ArrowDownRight, ArrowRight, BarChart3, Bookmark, Braces, Database, FileText, GitBranch, History, Search, ShieldCheck, Table2 } from "lucide-react";
import styles from "./page.module.css";

const features = [
    { href: "/dashboard/query-studio", icon: Braces, title: "Query Studio", description: "Turn a plain-English question into SQL, then review and run the query." },
    { href: "/dashboard/data-visualizer", icon: BarChart3, title: "Data Visualizer", description: "Describe the chart you need and explore the result as a visualization." },
    { href: "/dashboard/schema-explorer", icon: GitBranch, title: "Schema Explorer", description: "Browse tables, columns, and relationships in a connected database." },
    { href: "/dashboard/database-browser", icon: Table2, title: "Database Browser", description: "Open tables and inspect their rows from the workspace." },
    { href: "/dashboard/report-builder", icon: FileText, title: "Report Builder", description: "Build a report from a question, query results, and a written summary." },
    { href: "/dashboard/data-autoflow", icon: Database, title: "Data AutoFlow", description: "Upload data files to profile, compare, and explore their contents." },
];

const faqs = [
    { question: "Which database can I connect?", answer: "The current database connection flow is built for PostgreSQL." },
    { question: "Can I explore Talk2DB without connecting a database?", answer: "Yes. The interactive demo opens with a built-in dataset, so you can try questions without signing in or adding a connection." },
    { question: "What is in the demo dataset?", answer: "The demo includes customers, products, orders, and employees tables." },
    { question: "How does Talk2DB run PostgreSQL queries?", answer: "The app executes queries in a read-only PostgreSQL transaction." },
];

let tasteRuntimeStarted = false;

function startTasteRuntime() {
    if (tasteRuntimeStarted) return;
    tasteRuntimeStarted = true;
    const html = document.documentElement;
    html.classList.add("m-enter");
    // Keep the hero readable while the motion module loads. The module still
    // settles the frame and dealt moments after it attaches.
    window.requestAnimationFrame(() => html.classList.add("m-enter-done"));

    const motion = document.createElement("script");
    motion.type = "module";
    motion.src = "/assets/motion/motion.js";
    const system = document.createElement("script");
    system.type = "module";
    system.src = "/assets/system.js";
    system.addEventListener("load", () => document.body.append(motion), { once: true });
    system.addEventListener("error", () => {
        tasteRuntimeStarted = false;
        console.error("Talk2DB's visual system could not be loaded.");
    }, { once: true });
    document.body.append(system);
}

function AppFrame() {
    const queryExamples = [
        { initials: "PR", source: "Products", prompt: "Find stock below 100 units", tag: "Selected" },
        { initials: "OR", source: "Orders", prompt: "Group orders by status", tag: "Saved" },
        { initials: "CU", source: "Customers", prompt: "List premium customers", tag: "Saved" },
        { initials: "EM", source: "Employees", prompt: "Average salary by department", tag: "Saved" },
    ];
    return (
        <div className={`frame frame--hero ${styles.appFrame}`} data-ui-pause-host>
            <div className={`ui app fill ${styles.appWindow}`} role="img" aria-label="Talk2DB Query Studio showing saved query examples, a low-stock SQL query, and four matching products">
                <div className="app__pane app__pane--list">
                    <div className={styles.windowFragment}>
                        <div className={styles.windowBar}>
                            <span className={styles.windowDots} aria-hidden="true"><i /><i /><i /></span>
                            <span className={styles.windowCrumb}><b>T</b> Talk2DB <i>/</i> Query examples</span>
                            <span className={styles.windowSearch}><Search size={12} aria-hidden="true" /><span>Filter queries</span><kbd>/</kbd></span>
                        </div>
                        <div className={styles.windowBody}>
                            <div className={styles.windowSidebar} aria-hidden="true">
                                <span className={styles.windowNavActive}><FileText size={13} aria-hidden="true" /><span>Examples</span></span>
                                <span className={styles.windowNav}><Table2 size={13} aria-hidden="true" /><span>Tables</span></span>
                                <span className={styles.windowGroup}>Workspace</span>
                                <span className={styles.windowNav}><History size={13} aria-hidden="true" /><span>History</span></span>
                                <span className={styles.windowNav}><Bookmark size={13} aria-hidden="true" /><span>Saved</span></span>
                            </div>
                            <div className={styles.queryList}>
                                <div className={styles.queryColumns}><span>Table</span><span>Question</span><span>Type</span></div>
                                <div className={styles.queryRows}>
                                    {queryExamples.map((query, index) => (
                                        <div className={`${styles.queryRow} ${index === 0 ? styles.queryRowSelected : ""}`} key={`${query.source}-${query.prompt}`}>
                                            <span className={styles.queryInitial}>{query.initials}</span>
                                            <span className={styles.queryText}><strong>{query.source}</strong><span>{query.prompt}</span></span>
                                            <span className={`${styles.queryTag} ${index === 0 ? styles.queryTagSelected : ""}`}>{query.tag}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div className={`app__pane app__pane--open ${styles.openPane}`}>
                    <div className={styles.openHeader}>
                        <div>
                            <span className={styles.openEyebrow}>Query Studio</span>
                            <strong>Products below 100 units</strong>
                        </div>
                        <span className={styles.readOnlyChip}><ShieldCheck size={13} aria-hidden="true" /> Read only</span>
                    </div>
                    <div className={styles.editorFragment}>
                        <div className={styles.codeToolbar}><span><b>SQL</b> low-stock.sql</span><span>Read only</span></div>
                        <ol className={styles.sqlLines} aria-label="Low stock query">
                            <li data-line="1"><code><span className={styles.sqlKeyword}>SELECT</span> name, category, stock</code></li>
                            <li data-line="2"><code><span className={styles.sqlKeyword}>FROM</span> products</code></li>
                            <li data-line="3" className={styles.sqlLineActive}><code><span className={styles.sqlKeyword}>WHERE</span> stock &lt; <span className={styles.sqlNumber}>100</span></code></li>
                            <li data-line="4"><code><span className={styles.sqlKeyword}>ORDER BY</span> stock <span className={styles.sqlKeyword}>ASC</span>;</code></li>
                        </ol>
                        <div className={styles.codeHint}>Keeps products with fewer than 100 units.</div>
                    </div>
                    <div className={styles.resultBlock}>
                        <div className={styles.resultHeader}>
                            <span>Results</span>
                            <span>4 rows</span>
                        </div>
                        <div className={styles.resultTableWrap}>
                            <table className={styles.resultTable}>
                                <thead><tr><th>Name</th><th>Category</th><th>Stock</th></tr></thead>
                                <tbody>
                                    <tr><td>Standing Desk</td><td>Furniture</td><td>28</td></tr>
                                    <tr><td>Ergonomic Chair</td><td>Furniture</td><td>42</td></tr>
                                    <tr><td>Bookshelf</td><td>Furniture</td><td>55</td></tr>
                                    <tr><td>Monitor 27&quot;</td><td>Electronics</td><td>63</td></tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function Home() {
    const { status } = useSession();
    const router = useRouter();

    useEffect(() => {
        if (status === "authenticated") router.replace("/dashboard");
    }, [status, router]);

    useEffect(() => {
        if (status === "unauthenticated") startTasteRuntime();
    }, [status]);

    if (status === "authenticated") return null;

    return (
        <>
            <header id="site-navigation" className={`nav nav--centre ${styles.marketing} ${styles.siteNav}`}>
                <div className={`wrap ${styles.navWrap}`}>
                    <a className="skip-link" href="#top">Skip to content</a>
                    <Link href="/" className={styles.brand} aria-label="Talk2DB home">
                        <span className={styles.brandMark} aria-hidden="true"><i /><i /><i /><i /></span>
                        <span>Talk2DB</span>
                    </Link>
                    <nav id="main-navigation" className={`nav__links ${styles.navLinks}`} aria-label="Main navigation">
                        <a className="nav__link" href="#product">Product</a>
                        <a className="nav__link" href="#workflow">Workflow</a>
                        <a className="nav__link" href="#features">Features</a>
                        <a className="nav__link" href="#faq">FAQ</a>
                    </nav>
                    <div className={`nav__actions ${styles.navActions}`}>
                        <Link href="/auth/login" className={`btn btn--secondary ${styles.navSignIn}`}>Sign in</Link>
                        <Link href="/demo" className="btn btn--primary">Try the demo</Link>
                    </div>
                    <button className={`nav__toggle ${styles.navToggle}`} type="button" aria-label="Toggle navigation" aria-controls="main-navigation" aria-expanded="false">
                        <span /><span />
                    </button>
                </div>
            </header>

            <main id="top" className={styles.marketing}>
                <section id="product" className={`section section--hero hero ${styles.hero}`} data-enter>
                    <div className={`wrap ${styles.heroWrap}`}>
                        <div className={`hero-text ${styles.heroContent}`}>
                            <div className={`hero-copy ${styles.heroCopy}`}>
                                <p className={styles.eyebrow}>Natural-language queries for PostgreSQL</p>
                                <h1 className={`mo-lt__type ${styles.heroTitle}`} data-moment="liquid-type">AI SQL assistant for PostgreSQL</h1>
                                <p className={styles.heroLead}>Ask in plain English, review SQL, and inspect results from the included dataset or your PostgreSQL database.</p>
                                <p className={styles.heroFact}>4 low-stock rows · PostgreSQL queries run read-only.</p>
                                <div className={`btn-row ${styles.heroActions}`}>
                                    <Link className="btn btn--primary" href="/demo">Try the demo</Link>
                                    <a className="btn btn--secondary" href="#workflow">See the workflow <ArrowDownRight size={16} aria-hidden="true" /></a>
                                </div>
                            </div>
                            <AppFrame />
                        </div>
                    </div>
                </section>

                <section id="workflow" className={`section ${styles.section} bg-band`}>
                    <div className={`wrap ${styles.sectionWrap}`}>
                        <div className={styles.sectionHead}>
                            <h2>From question to result</h2>
                            <p className={styles.eyebrow}>A practical query workflow</p>
                            <p>Talk2DB keeps the steps together so you can inspect what will run and see the returned rows.</p>
                        </div>
                        <ol className={styles.steps}>
                            <li><div><span className={styles.stepNumber}>01</span><h3>Ask in plain English</h3><p>Describe the data you need in your own words.</p></div></li>
                            <li><div><span className={styles.stepNumber}>02</span><h3>Review the SQL</h3><p>Read and edit the generated PostgreSQL query before you run it.</p></div></li>
                            <li><div><span className={styles.stepNumber}>03</span><h3>Inspect query results</h3><p>Inspect the rows, then continue in charts, reports, or the schema tools.</p></div></li>
                        </ol>
                        <div className={styles.workflowPreview} data-diagram data-visual="query-workflow" role="img" aria-label="Workflow example: ask for products below 100 units, review the SQL, and inspect four results">
                            <div><span>QUESTION</span><strong>Find products below 100 units</strong></div>
                            <ArrowRight size={18} aria-hidden="true" />
                            <div><span>SQL REVIEW</span><code>SELECT name, stock WHERE stock &lt; 100</code></div>
                            <ArrowRight size={18} aria-hidden="true" />
                            <div><span>RESULTS</span><strong>4 matching products</strong></div>
                        </div>
                    </div>
                </section>

                <section id="features" className={`section ${styles.section} ${styles.featuresSection} g2m`}>
                    <div className={`wrap ${styles.sectionWrap} g2m`}>
                        <div className={`group ${styles.featureIntroGroup}`}>
                            <div className={styles.sectionHead}>
                                <h2>Talk2DB workspace tools</h2>
                                <p className={styles.eyebrow}>Inside the workspace</p>
                                <p>Move from a question to a query, then use the same workspace to inspect and present what you find.</p>
                            </div>
                            <div className={styles.featureVisual} data-diagram data-visual="inventory-chart" role="img" aria-label="Inventory result: 125 furniture units and 63 electronics units across four products">
                                <div className={styles.featureVisualHead}><span>Inventory snapshot</span><span>4 products</span></div>
                                <div className={styles.featureBars}>
                                    <div><span>Furniture</span><span className={styles.featureBarTrack}><i className={styles.featureBarFurniture} /></span><strong>125</strong></div>
                                    <div><span>Electronics</span><span className={styles.featureBarTrack}><i className={styles.featureBarElectronics} /></span><strong>63</strong></div>
                                </div>
                                <p>Units in the current result set</p>
                            </div>
                        </div>
                        <div className={`group ${styles.featureListGroup}`}>
                            <div className={styles.featureGrid}>
                                {features.map(({ href, icon: Icon, title, description }) => (
                                    <Link href={href} className={styles.feature} key={title}>
                                        <span className={styles.featureIcon}><Icon size={19} strokeWidth={1.7} aria-hidden="true" /></span>
                                        <span className={styles.featureBody}><strong>{title}</strong><span>{description}</span></span>
                                        <ArrowRight className={styles.featureArrow} size={16} aria-hidden="true" />
                                    </Link>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>

                <section id="statement" className={`section ${styles.statementSection}`}>
                    <div className={`wrap grid ${styles.statementWrap}`}>
                        <h2 data-moment="letters-assemble" className={`mo-la__type ${styles.statementTitle}`}>From question to table</h2>
                        <span className={styles.statementRule} aria-hidden="true" />
                        <p className="mo-la__sub">See the SQL that answers a question and the rows it returns, together in one workspace.</p>
                        <div className={styles.statementFlow} data-diagram data-visual="question-to-results" role="img" aria-label="A plain-English question becomes reviewable SQL and a four-row result">
                            <div><span>QUESTION</span><strong>Find low-stock products</strong></div>
                            <ArrowRight size={17} aria-hidden="true" />
                            <div><span>SQL</span><code>stock &lt; 100</code></div>
                            <ArrowRight size={17} aria-hidden="true" />
                            <div><span>ROWS</span><strong>4 products</strong></div>
                        </div>
                    </div>
                </section>

                <section id="faq" className={`section ${styles.section} ${styles.faqSection}`}>
                    <div className={`wrap ${styles.faqWrap}`}>
                        <div className={styles.faqGrid}>
                            <div className={styles.faqAside}>
                                <div className={styles.sectionHead}>
                                    <h2>Talk2DB, clearly explained</h2>
                                    <p className={styles.eyebrow}>Common questions</p>
                                    <p>Explore the included dataset, or connect PostgreSQL to use your own tables.</p>
                                </div>
                                <div className={styles.faqVisual} data-visual="demo-schema" role="img" aria-label="The included dataset has four tables: customers, products, orders, and employees">
                                    <span>INCLUDED DATASET</span><strong>4 tables</strong><p>Customers · Products · Orders · Employees</p>
                                </div>
                                <div className={styles.trustVisual} data-diagram data-visual="connection-steps" role="img" aria-label="Connect PostgreSQL, review generated SQL, then inspect returned rows">
                                    <div className={styles.trustVisualHead}><ShieldCheck size={20} aria-hidden="true" /><strong>Connect PostgreSQL</strong></div>
                                    <p className={styles.trustLead}>Sign in, add a connection, then use the query and schema tools with your data.</p>
                                    <ol>
                                        <li><span>01</span><div><strong>Review generated SQL</strong><p>Inspect the query before execution.</p></div></li>
                                        <li><span>02</span><div><strong>Inspect returned rows</strong><p>Continue with charts or reports.</p></div></li>
                                    </ol>
                                </div>
                            </div>
                            <div className={styles.faqList}>
                                {faqs.map(({ question, answer }) => (
                                    <details className={`faq ${styles.faqItem}`} key={question} open>
                                        <summary>{question}</summary>
                                        <p>{answer}</p>
                                    </details>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>

            </main>
            <footer id="closing" className={`footer footer--statement closing ${styles.closeSection}`}>
                <div className={`wrap ${styles.closeWrap}`}>
                    <div className={`closing__cta close--type ${styles.closeCta}`}>
                        <h2>Try a question on the demo dataset.</h2>
                        <p className={styles.closeEyebrow}>PostgreSQL, with a built-in dataset.</p>
                        <p>Explore the included tables first, then sign in to connect your PostgreSQL database.</p>
                        <div className={styles.closeActions}>
                            <Link className="btn btn--primary btn--xl" href="/demo">Try the demo</Link>
                            <Link className="link" href="/auth/register">Create an account</Link>
                        </div>
                        <div className={styles.closePreview} data-diagram data-visual="demo-path" role="img" aria-label="Demo path: ask a question, review PostgreSQL SQL, and see four matching rows">
                            <div><span>01</span><strong>Ask a question</strong><small>Use plain English</small></div>
                            <ArrowRight size={18} aria-hidden="true" />
                            <div><span>02</span><strong>Review SQL</strong><small>Read before running</small></div>
                            <ArrowRight size={18} aria-hidden="true" />
                            <div><span>03</span><strong>See 4 rows</strong><small>Start with the included tables</small></div>
                        </div>
                    </div>
                    <div className={`closing__links ${styles.footerWrap}`}>
                        <Link href="/" className={styles.brand} aria-label="Talk2DB home">
                            <span className={styles.brandMark} aria-hidden="true"><i /><i /><i /><i /></span>
                            <span>Talk2DB</span>
                        </Link>
                        <span className={styles.footerText}>Ask better questions of your PostgreSQL data.</span>
                        <div className={styles.footerLinks}>
                            <Link href="/demo">Demo</Link>
                            <Link href="/auth/login">Sign in</Link>
                            <Link href="/auth/register">Create account</Link>
                        </div>
                    </div>
                </div>
            </footer>
        </>
    );
}
