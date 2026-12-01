import dynamic from "next/dynamic";

const WindowConfetti = dynamic(() => import("../components/window-confetti"), {
  ssr: false,
});

const TABNEWS_URL = "https://www.tabnews.com.br";

const REVALIDATE_SECONDS = 60;
const REVALIDATE_ON_ERROR_SECONDS = 10;
const FETCH_TIMEOUT_MS = 5000;

export async function getStaticProps() {
  let totalContents = null;

  try {
    const response = await fetch(
      `${TABNEWS_URL}/api/v1/contents?strategy=new&per_page=1`,
      { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) },
    );
    const totalRows = response.headers.get("x-pagination-total-rows");
    if (response.ok && totalRows !== null) {
      totalContents = Number(totalRows);
    }
  } catch (error) {
    console.error("Falha ao consultar a API do TabNews:", error);
  }

  return {
    props: { totalContents },
    revalidate:
      totalContents !== null ? REVALIDATE_SECONDS : REVALIDATE_ON_ERROR_SECONDS,
  };
}

function Home({ totalContents }) {
  return (
    <main
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "100vh",
        margin: 0,
        padding: "0 24px",
        fontFamily: "sans-serif",
        textAlign: "center",
      }}
    >
      <WindowConfetti />

      <h1>Em construção</h1>
      <p style={{ maxWidth: 640, fontSize: 20, lineHeight: 1.5 }}>
        Estamos neste exato momento reconstruindo o TabNews, um lugar na
        internet para quem trabalha em tecnologia e precisa consumir conteúdos
        com valor concreto
      </p>

      <p style={{ fontSize: 18 }}>
        {totalContents !== null ? (
          <>
            <strong>{totalContents.toLocaleString("pt-BR")}</strong> conteúdos
            publicados no TabNews
          </>
        ) : (
          "Não foi possível carregar o total de conteúdos publicados no TabNews"
        )}
      </p>

      <a href={TABNEWS_URL} target="_blank" rel="noopener noreferrer">
        Acesse o site oficial do TabNews
      </a>
    </main>
  );
}

export default Home;
