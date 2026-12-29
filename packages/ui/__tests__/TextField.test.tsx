import React from 'react';
import { AccessibilityInfo } from 'react-native';
import { fireEvent, screen } from '@testing-library/react-native';
import { TextField } from '../src/molecules/TextField';
import { renderWithTheme } from './testUtils';

describe('<TextField /> (Jest + RNTL v13 — Dynamic Type & Live-Region A11y)', () => {
  it('keeps allowFontScaling enabled, meets >= 48dp touch target, and updates value', () => {
    const onChangeText = jest.fn();
    renderWithTheme(
      <TextField
        label="Monto (S/)"
        value="250.00"
        onChangeText={onChangeText}
      />
    );

    const input = screen.getByLabelText('Monto (S/)');
    expect(input.props.allowFontScaling).toBe(true);
    expect(input.props.style.minHeight).toBeGreaterThanOrEqual(48);

    fireEvent.changeText(input, '300.00');
    expect(onChangeText).toHaveBeenCalledWith('300.00');
  });

  it('announces validation errors via VoiceOver/TalkBack and exposes alert role', () => {
    renderWithTheme(
      <TextField
        label="Correo"
        value="bad-email"
        onChangeText={() => {}}
        errorMessage="Ingresa un correo válido"
      />
    );

    const alert = screen.getByRole('alert');
    expect(alert.props.accessibilityLiveRegion).toBe('polite');
    expect(AccessibilityInfo.announceForAccessibility).toHaveBeenCalledWith(
      'Correo: Ingresa un correo válido'
    );
  });

  it('marks input as disabled when disabled prop is true', () => {
    renderWithTheme(
      <TextField
        label="País"
        value="Perú"
        onChangeText={() => {}}
        disabled
      />
    );

    const input = screen.getByLabelText('País');
    expect(input.props.editable).toBe(false);
    expect(input).toBeDisabled();
  });
});
