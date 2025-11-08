import { useTranslation } from '@/lib/i18n';
import { FC, ReactNode } from 'react';
import { useDynamicTranslation } from '@/hooks/use-dynamic-translation';

interface TranslatedTextProps {
  text: string;
  fallback?: string;
  className?: string;
  as?: keyof JSX.IntrinsicElements;
}

/**
 * A component that ensures text is always translated
 */
export const TranslatedText: FC<TranslatedTextProps> = ({
  text,
  fallback,
  className,
  as: Component = 'span'
}) => {
  const { t } = useTranslation();
  const initialText = t(text, fallback) || text;
  const translatedText = useDynamicTranslation(initialText);

  return (
    <Component className={className}>
      {translatedText}
    </Component>
  );
};

interface TranslatedChildrenProps {
  children: ReactNode;
  className?: string;
  as?: keyof JSX.IntrinsicElements;
}

/**
 * A component that ensures child text content is translated
 */
export const TranslatedChildren: FC<TranslatedChildrenProps> = ({
  children,
  className,
  as: Component = 'div'
}) => {
  const { t } = useTranslation();

  const translateNode = (node: ReactNode): ReactNode => {
    if (typeof node === 'string') {
      return t(node) || node;
    }
    if (Array.isArray(node)) {
      return node.map((child, i) => translateNode(child));
    }
    if (node && typeof node === 'object' && 'props' in node) {
      return {
        ...node,
        props: {
          ...node.props,
          children: translateNode(node.props.children),
        },
      };
    }
    return node;
  };

  return (
    <Component className={className}>
      {translateNode(children)}
    </Component>
  );
};