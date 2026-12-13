import type { ComponentProps } from 'react';

type ImageProps = Omit<ComponentProps<'img'>, 'src'> & {
  src: string | { src: string };
};

export default function NativeImage({ src, alt, ...props }: ImageProps) {
  return <img {...props} src={typeof src === 'string' ? src : src.src} alt={alt} />;
}
