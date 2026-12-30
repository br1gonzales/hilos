// Public Root Barrel Export — Consumers never import deep internal paths!
export { ThemeProvider, useTheme, useThemedStyles, type ThemeProviderProps } from './theme/ThemeProvider.tsx';

// Atoms
export { Text, type TextProps, type TypographyVariant } from './atoms/Text.tsx';
export { Button, type ButtonProps } from './atoms/Button.tsx';

// Molecules
export { TextField, type TextFieldProps } from './molecules/TextField.tsx';

// Organisms
export { DismissibleSheet, type DismissibleSheetProps } from './organisms/DismissibleSheet.tsx';
export { FroalaRichTextEditor, type FroalaRichTextEditorProps } from './organisms/FroalaRichTextEditor.tsx';

// Templates
export { FormScreenTemplate, type FormScreenTemplateProps } from './templates/FormScreenTemplate.tsx';

// Security & Accessibility Utilities
export { sanitizeFroalaHtml } from './utils/sanitizeHtml.ts';
export { getContrastRatio, getRelativeLuminance } from './utils/contrast.ts';
