import * as React from "react"
import { graphql } from "gatsby"
import {Container, createTheme} from "@mui/material";
import Header from "../components/Header";
import { attachStrings } from "../components/strings";
import {ThemeProvider} from "@mui/material/styles";
import "./Main.css"

const theme = createTheme({
  typography: {
    fontFamily: '"Merriweather", serif',
  },
  components: {
    MuiToolbar: {
      styleOverrides: {
        root: {
          backgroundColor: "transparent !important",
        },

      },
    },
    MuiButton: {
     styleOverrides: {
         text: {
             color: "#1f6883 !important",
             textTransform: "none",
             fontSize: "1.05rem",
         }
     }
    }
  },
});

export default function PageTemplate({
  data, // this prop will be injected by the GraphQL query below.
}) {
  const content = React.useRef(null)
  const { markdownRemark } = data // data.markdownRemark holds your post data
      const { frontmatter, html } = markdownRemark
  React.useEffect(() => attachStrings(content.current), [html])
  return (
    <div>
      <div className="glow" aria-hidden="true"><i /><i /><i /><i /></div>
      <ThemeProvider theme={theme}>
          <div className="site-head">
            <Container maxWidth={"lg"}>
              <Header />
            </Container>
          </div>
      </ThemeProvider>
      <Container maxWidth={"lg"} component="main" className="page">
        {frontmatter.title && <h1>{frontmatter.title}</h1>}
        <div
          ref={content}
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </Container>
    </div>
  )
}

const SITE = "https://cadenzalabs.org"
const DESCRIPTION =
  "Cadenza Labs is an independent non-profit AI safety research organization building and benchmarking lie detectors for large language models."

export const Head = ({ data, location }) => {
  const { title, slug } = data.markdownRemark.frontmatter
  const name = slug === "/about" ? "About" : title
  const pageTitle = name ? `${name} | Cadenza Labs` : "Cadenza Labs | Building Robust Lie Detectors"
  const url = SITE + (location?.pathname || "/")
  const image = `${SITE}/icons/icon-512x512.png`
  return (
    <>
      <html lang="en" />
      <title>{pageTitle}</title>
      <meta name="description" content={DESCRIPTION} />
      <link rel="canonical" href={url} />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content="Cadenza Labs" />
      <meta property="og:title" content={pageTitle} />
      <meta property="og:description" content={DESCRIPTION} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={image} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:site" content="@cadenza_labs" />
      <meta name="twitter:title" content={pageTitle} />
      <meta name="twitter:description" content={DESCRIPTION} />
      <meta name="twitter:image" content={image} />
    </>
  )
}

export const pageQuery = graphql`
  query($id: String!) {
    markdownRemark(id: { eq: $id }) {
      html
      frontmatter {
        slug
        title
      }
    }
  }
`