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