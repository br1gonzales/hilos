import React from 'react';
import { View } from 'react-native';
import type { Meta, StoryObj } from '@storybook/react';
import { Text, useTheme } from '@ds/ui';

function TypographyShowcase() {
  const theme = useTheme();
  return (
    <View style={{ gap: theme.space.md }}>
      <Text variant="heading" weight="700">
        {theme.brandName}
      </Text>
      <Text variant="title" weight="600">
        Title · Variable Font ({theme.fontFamilyVariable})
      </Text>
      <Text variant="body" tone="primary">
        Body copy respects OS Dynamic Type scaling (`allowFontScaling=true`) and WCAG 2.1 AA contrast across every brand and dark mode.
      </Text>
      <Text variant="body" tone="muted">
        Muted secondary copy — tested &gt;= 4.5:1 on surface.canvas.
      </Text>
      <Text variant="caption" tone="danger" weight="600">
        Danger caption token · accessible alert color
      </Text>
    </View>
  );
}

const meta: Meta = {
  title: 'Atoms/Text',
  component: TypographyShowcase,
};

export default meta;
type Story = StoryObj;

export const AllVariants: Story = {};

export const AllBrandsComparison: Story = {
  render: () => <TypographyShowcase />,
  globals: { brand: 'brand-b', mode: 'dark' },
};
