export interface EmbedProvider {
  match: RegExp;
  getId: (url: string, match: RegExpMatchArray) => string;
  render: (id: string) => string;
}