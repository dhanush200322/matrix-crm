import * as React from 'react';
import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Section,
  Text,
} from '@react-email/components';

export interface MatrixEmailProps {
  previewText: string;
  heading: string;
  greeting: string;
  paragraphs: string[];
  ctaLabel: string;
  ctaUrl: string;
  footerNote?: string;
}

export function MatrixEmailLayout({
  previewText,
  heading,
  greeting,
  paragraphs,
  ctaLabel,
  ctaUrl,
  footerNote,
}: MatrixEmailProps): React.JSX.Element {
  return (
    <Html>
      <Head />
      <Preview>{previewText}</Preview>
      <Body style={styles.body}>
        <Container style={styles.container}>
          <Section style={styles.header}>
            <Text style={styles.brandText}>
              <span style={styles.brandBadge}>M</span>
              <span>MATRIX CRM</span>
            </Text>
          </Section>

          <Section style={styles.content}>
            <Heading as="h1" style={styles.heading}>
              {heading}
            </Heading>
            <Text style={styles.paragraph}>{greeting}</Text>
            {paragraphs.map((line, idx) => (
              <Text key={idx} style={styles.paragraph}>
                {line}
              </Text>
            ))}

            <Section style={styles.ctaContainer}>
              <Button href={ctaUrl} style={styles.ctaButton}>
                {ctaLabel}
              </Button>
            </Section>

            {footerNote && <Text style={styles.mutedNote}>{footerNote}</Text>}

            <Hr style={styles.divider} />
            <Text style={styles.footer}>
              Sent by MATRIX CRM. If you did not expect this message, you may safely ignore it.
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

const styles = {
  body: {
    backgroundColor: '#F8FAFC',
    fontFamily:
      '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    margin: '0',
    padding: '24px 12px',
  },
  container: {
    backgroundColor: '#FFFFFF',
    border: '1px solid #E2E8F0',
    borderRadius: '8px',
    margin: '0 auto',
    maxWidth: '600px',
    overflow: 'hidden',
  },
  header: {
    backgroundColor: '#14243A',
    padding: '20px 28px',
  },
  brandText: {
    color: '#FFFFFF',
    fontSize: '16px',
    fontWeight: '700',
    letterSpacing: '0.02em',
    margin: '0',
  },
  brandBadge: {
    backgroundColor: '#2563EB',
    borderRadius: '4px',
    color: '#FFFFFF',
    display: 'inline-block',
    fontSize: '12px',
    fontWeight: '700',
    lineHeight: '22px',
    marginRight: '10px',
    textAlign: 'center' as const,
    width: '22px',
  },
  content: {
    padding: '28px',
  },
  heading: {
    color: '#0F172A',
    fontSize: '20px',
    fontWeight: '600',
    lineHeight: '28px',
    margin: '0 0 16px',
  },
  paragraph: {
    color: '#0F172A',
    fontSize: '15px',
    lineHeight: '24px',
    margin: '0 0 14px',
  },
  ctaContainer: {
    margin: '24px 0',
  },
  ctaButton: {
    backgroundColor: '#2563EB',
    borderRadius: '6px',
    color: '#FFFFFF',
    display: 'inline-block',
    fontSize: '14px',
    fontWeight: '600',
    padding: '12px 22px',
    textDecoration: 'none',
  },
  mutedNote: {
    color: '#64748B',
    fontSize: '13px',
    lineHeight: '20px',
    margin: '0 0 16px',
  },
  divider: {
    borderColor: '#E2E8F0',
    margin: '24px 0 16px',
  },
  footer: {
    color: '#64748B',
    fontSize: '12px',
    lineHeight: '18px',
    margin: '0',
  },
};
