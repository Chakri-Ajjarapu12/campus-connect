import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Tabs, TabList, Tab, TabPanel } from './Tabs';

describe('Tabs Component Suite', () => {
  it('renders tabs and displays default selected tabpanel', () => {
    render(
      <Tabs defaultTab="tab1">
        <TabList>
          <Tab id="tab1">Tab One</Tab>
          <Tab id="tab2">Tab Two</Tab>
        </TabList>
        <TabPanel id="tab1">Panel One Content</TabPanel>
        <TabPanel id="tab2">Panel Two Content</TabPanel>
      </Tabs>,
    );

    expect(screen.getByText('Panel One Content')).toBeDefined();
    expect(screen.queryByText('Panel Two Content')).toBeNull();
  });

  it('switches tab panel when a different tab is clicked', () => {
    render(
      <Tabs defaultTab="tab1">
        <TabList>
          <Tab id="tab1">Tab One</Tab>
          <Tab id="tab2">Tab Two</Tab>
        </TabList>
        <TabPanel id="tab1">Panel One Content</TabPanel>
        <TabPanel id="tab2">Panel Two Content</TabPanel>
      </Tabs>,
    );

    fireEvent.click(screen.getByText('Tab Two'));

    expect(screen.queryByText('Panel One Content')).toBeNull();
    expect(screen.getByText('Panel Two Content')).toBeDefined();
  });
});
