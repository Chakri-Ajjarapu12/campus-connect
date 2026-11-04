import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from './Card';

describe('Card Component Suite', () => {
  it('renders a full card structure with title, description, content, and footer', () => {
    render(
      <Card>
        <CardHeader>
          <CardTitle>Task Title</CardTitle>
          <CardDescription>Task brief details</CardDescription>
        </CardHeader>
        <CardContent>
          <p>Main body content goes here.</p>
        </CardContent>
        <CardFooter>
          <span>Footer note</span>
        </CardFooter>
      </Card>,
    );

    expect(screen.getByText('Task Title')).toBeDefined();
    expect(screen.getByText('Task brief details')).toBeDefined();
    expect(screen.getByText('Main body content goes here.')).toBeDefined();
    expect(screen.getByText('Footer note')).toBeDefined();
  });

  it('applies hoverable styles when hoverable prop is true', () => {
    const { container } = render(<Card hoverable>Content</Card>);
    expect(container.firstChild).toBeDefined();
    expect((container.firstChild as HTMLElement).className).toContain('hover:shadow-card-hover');
  });
});
