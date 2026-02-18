import { createGlobalStyle } from "styled-components";

import "modern-normalize";

export const GlobalStyle = createGlobalStyle`
   
   *,
*::before,
*::after {
  box-sizing: border-box;
}

.html {
  height: 100%;
}

ul,
ol {
  padding: 0;
}

body,
h1,
h2,
h3,
h4,
h5,
h6,
p,
ul,
ol,
li,
figure,
figcaption,
blockquote,
dl,
dd {
  margin: 0;
  padding: 0;
}

body {
  min-height: 100%;
  scroll-behavior: smooth;
  /* overflow-y: hidden; */
  scrollbar-width: thin;
  /* scrollbar-color: #888 #f0f0f0; */
  text-rendering: optimizeSpeed;
  line-height: 1.5;
  font-family: "Roboto", sans-serif;
                    
  margin: 0;
  padding: 0;
  height: 100%;
  width: 100%;
  background-image:
  linear-gradient(360deg, rgba(121, 170, 224, 0) 0%, #79aae0 100%), /* полупрозрачный чёрный градиент */
    url('background.png');
  background-repeat: no-repeat;
  background-size: cover;
  background-position: center;
  background-color: ${p => p.theme.color.mainColor};
  background-color: ${p => p.theme.color.mainColor};
}

ul,
ol {
  list-style: none;
}

a {
  text-decoration-skip-ink: auto;
  text-decoration: none;
}

img {
  max-width: 100%;
  display: block;
}

article > * + * {
  margin-top: 1em;
}

input,
button,
textarea,
select {
  font: inherit;
}

button {
  cursor: pointer;
  border: none;
  background: none;
  outline: none;
  padding: 0;
  margin: 0;
  
}

/* Для Webkit-браузеров */
&::-webkit-scrollbar {
    width: 8px;
  }

  &::-webkit-scrollbar-thumb {
    background-color: #888;
    border-radius: 4px;
  }

  &::-webkit-scrollbar-thumb:hover {
    background-color: #555;
  }

  &::-webkit-scrollbar-track {
    background-color: #f0f0f0;
  }

`;