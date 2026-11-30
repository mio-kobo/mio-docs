declare module 'virtual:mio-code-previews' {
  type CodePreview = {
    html: string;
    preProps: import('react').ComponentProps<'pre'>;
  };
  export const homePreview: CodePreview;
  export const exercisePreviews: Readonly<Record<string, CodePreview | undefined>>;
}
