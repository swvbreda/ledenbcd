/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import { Body, Container, Head, Heading, Html, Preview, Text } from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const LoginAliasVerification = ({ code }: { code?: string }) => (
  <Html lang="nl" dir="ltr">
    <Head />
    <Preview>Controlecode voor extra inlogadres</Preview>
    <Body style={{ backgroundColor: '#ffffff', fontFamily: 'Arial, sans-serif' }}>
      <Container style={{ padding: '24px' }}>
        <Heading style={{ fontSize: '20px' }}>Controlecode extra inlogadres</Heading>
        <Text>Iemand vroeg in het ledenportaal om dit adres als extra inlogadres aan een persoonlijk account te koppelen.</Text>
        <Text style={{ fontSize: '28px', letterSpacing: '6px', fontWeight: 700 }}>{code}</Text>
        <Text>De code is 15 minuten geldig. Deze code geeft geen toegang tot een account. Heb je dit niet aangevraagd? Negeer deze mail.</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: LoginAliasVerification,
  subject: 'Controlecode extra inlogadres',
  displayName: 'Extra inlogadres – controlecode',
  previewData: { code: '123456' },
} satisfies TemplateEntry
