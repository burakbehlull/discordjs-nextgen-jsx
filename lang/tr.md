# discordjs-nextgen-jsx

`discordjs-nextgen` icin native JSX runtime ve plugin destegi.

[English Documentation](../README.md)

## Kurulum

```ts
import { App } from 'discordjs-nextgen';
import { JSXPlugin } from 'discordjs-nextgen-jsx';

const app = new App();
app.use(new JSXPlugin());
```

## TypeScript Ayari

```json
{
  "compilerOptions": {
    "jsx": "react-jsx",
    "jsxImportSource": "discordjs-nextgen-jsx"
  }
}
```

## Embed Ornegi

```tsx
import {
  Author,
  Color,
  Description,
  Embed,
  FieldText,
  Fields,
  Footer,
  Image,
  Thumbnail,
  Timestamp,
  Title,
} from 'discordjs-nextgen-jsx';

await message.reply({
  embeds: [
    <Embed>
      <Color random />
      <Author iconUrl="https://example.com/avatar.png">Nextgen Bot</Author>
      <Title>Hos geldin</Title>
      <Description>Embed artik JSX bilesenleriyle yazilabiliyor.</Description>

      <Fields>
        <FieldText value="Aktif" inline>Durum</FieldText>
        <FieldText value="v1.0.0" inline>Surum</FieldText>
        <FieldText value="JSX ile field yazimi">Detay</FieldText>
      </Fields>

      <Thumbnail url="https://example.com/thumb.png" />
      <Image url="https://example.com/banner.png" />
      <Timestamp />
      <Footer>discordjs-nextgen-jsx</Footer>
    </Embed>,
  ],
});
```

## Desteklenen Embed Bilesenleri

- `Embed`
- `Author`
- `Title`
- `Description`
- `Footer`
- `Fields`
- `Field`
- `FieldText`
- `Image`
- `Thumbnail`
- `Timestamp`
- `Color`

## Notlar

- `<Timestamp />` yazarsan `.setTimestamp()` gibi o anki zamani kullanir.
- `<Timestamp value={new Date()} />` icin `Date`, `string` ve `number` de verebilirsin.
- `<Color random />` rastgele embed rengi uretir.
- `<Color value={0x5865f2} />` ile sabit renk verebilirsin.
- `<Color>#5865f2</Color>` ve `<Color>0x5865f2</Color>` kullanimlari da desteklenir.
