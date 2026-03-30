# discordjs-nextgen-jsx

Native JSX runtime and plugin support for `discordjs-nextgen`.

```ts
import { App } from 'discordjs-nextgen';
import { JSXPlugin } from 'discordjs-nextgen-jsx';

const app = new App();
app.use(new JSXPlugin());
```

```json
{
  "compilerOptions": {
    "jsx": "react-jsx",
    "jsxImportSource": "discordjs-nextgen-jsx"
  }
}
```
