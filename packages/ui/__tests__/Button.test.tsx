import React from 'react';
import { Text as RNText } from 'react-native';
import { themes } from '@ds/tokens';
import { fireEvent, screen } from '@testing-library/react-native';
import { Button } from '../src/atoms/Button';
import { renderWithTheme } from './testUtils';

describe('<Button /> (Jest + RNTL v13 — Behavior, Tokens & Accessibility)', () => {
  it('exposes button role, accessible name, and fires onPress when active', () => {
    const onPress = jest.fn();
    renderWithTheme(<Button label="Confirmar pago" onPress={onPress} />);

    const button = screen.getByRole('button', { name: 'Confirmar pago' });
    expect(button).toBeEnabled();
    expect(button).not.toBeBusy();

    fireEvent.press(button);
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('blocks press and announces disabled + busy state while loading', () => {
    const onPress = jest.fn();
    renderWithTheme(<Button label="Procesando" loading onPress={onPress} />);

    const button = screen.getByRole('button', { name: 'Procesando' });
    expect(button).toBeDisabled();
    expect(button).toBeBusy();

    fireEvent.press(button);
    expect(onPress).not.toHaveBeenCalled();
  });

  it('applies distinct Style Dictionary v4 tokens per brand and dark mode', () => {
    const first = renderWithTheme(
      <Button label="Comprar" onPress={() => {}} />,
      { brand: 'brand-a', mode: 'light' }
    );
    const btnA = first.getByRole('button', { name: 'Comprar' });
    expect(btnA.props.style.backgroundColor).toBe(themes['brand-a'].light.color.action.primary);
    expect(btnA.props.style.borderRadius).toBe(themes['brand-a'].light.radius.button);
    first.unmount();

    // Brand B (Retail) uses pill radius + emerald dark-mode accent token
    const second = renderWithTheme(
      <Button label="Comprar" onPress={() => {}} />,
      { brand: 'brand-b', mode: 'dark' }
    );
    const btnB = second.getByRole('button', { name: 'Comprar' });
    expect(btnB.props.style.backgroundColor).toBe(themes['brand-b'].dark.color.action.primary);
    expect(btnB.props.style.borderRadius).toBe(themes['brand-b'].dark.radius.pill);
  });

  it('supports icon-only buttons with mandatory VoiceOver/TalkBack label', () => {
    const onPress = jest.fn();
    renderWithTheme(
      <Button
        iconOnly
        icon={<RNText>✕</RNText>}
        accessibilityLabel="Cerrar modal"
        onPress={onPress}
      />
    );

    const iconBtn = screen.getByRole('button', { name: 'Cerrar modal' });
    expect(iconBtn).toHaveAccessibleName('Cerrar modal');
    fireEvent.press(iconBtn);
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
