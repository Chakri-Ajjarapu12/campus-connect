import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { UserRole } from '@campusconnect/shared';
import { ProtectedRoute } from './ProtectedRoute';
import { AuthProvider } from '../../context/AuthContext';

describe('ProtectedRoute Component & Role Authorization Suite', () => {
  it('redirects unauthenticated users to /login preserving the redirect path', () => {
    render(
      <MemoryRouter initialEntries={['/dashboard/seeker']}>
        <AuthProvider initialUser={null} skipAutoRefresh={true}>
          <Routes>
            <Route path="/login" element={<div>Login Screen Destination</div>} />
            <Route element={<ProtectedRoute />}>
              <Route path="/dashboard/seeker" element={<div>Protected Dashboard Content</div>} />
            </Route>
          </Routes>
        </AuthProvider>
      </MemoryRouter>,
    );

    expect(screen.queryByText('Protected Dashboard Content')).toBeNull();
    expect(screen.getByText('Login Screen Destination')).toBeDefined();
  });

  it('renders child workstation content when user is authenticated', () => {
    const studentUser = {
      id: 'student-123',
      email: 'student@stanford.edu',
      firstName: 'Student',
      lastName: 'User',
      roles: [UserRole.WORK_SEEKER],
      activeRole: UserRole.WORK_SEEKER,
      isEmailVerified: true,
      isStudentVerified: true,
      status: 'ACTIVE',
    };

    render(
      <MemoryRouter initialEntries={['/dashboard/seeker']}>
        <AuthProvider initialUser={studentUser} skipAutoRefresh={true}>
          <Routes>
            <Route path="/login" element={<div>Login Screen</div>} />
            <Route element={<ProtectedRoute />}>
              <Route path="/dashboard/seeker" element={<div>Protected Student Content</div>} />
            </Route>
          </Routes>
        </AuthProvider>
      </MemoryRouter>,
    );

    expect(screen.getByText('Protected Student Content')).toBeDefined();
  });

  it('blocks non-admin users from accessing admin routes and redirects to /dashboard', () => {
    const nonAdminUser = {
      id: 'student-456',
      email: 'student@stanford.edu',
      firstName: 'Student',
      lastName: 'Seeker',
      roles: [UserRole.WORK_SEEKER],
      activeRole: UserRole.WORK_SEEKER,
      isEmailVerified: true,
      isStudentVerified: true,
      status: 'ACTIVE',
    };

    render(
      <MemoryRouter initialEntries={['/admin/users']}>
        <AuthProvider initialUser={nonAdminUser} skipAutoRefresh={true}>
          <Routes>
            <Route path="/dashboard" element={<div>Fallback Dashboard View</div>} />
            <Route element={<ProtectedRoute allowedRoles={[UserRole.ADMIN]} />}>
              <Route path="/admin/users" element={<div>Admin User Management View</div>} />
            </Route>
          </Routes>
        </AuthProvider>
      </MemoryRouter>,
    );

    expect(screen.queryByText('Admin User Management View')).toBeNull();
    expect(screen.getByText('Fallback Dashboard View')).toBeDefined();
  });

  it('permits authorized admin users into admin routes', () => {
    const adminUser = {
      id: 'admin-001',
      email: 'admin@campusconnect.internal',
      firstName: 'Security',
      lastName: 'Admin',
      roles: [UserRole.ADMIN],
      activeRole: UserRole.ADMIN,
      isEmailVerified: true,
      isStudentVerified: true,
      status: 'ACTIVE',
    };

    render(
      <MemoryRouter initialEntries={['/admin/users']}>
        <AuthProvider initialUser={adminUser} skipAutoRefresh={true}>
          <Routes>
            <Route path="/dashboard" element={<div>Fallback Dashboard View</div>} />
            <Route element={<ProtectedRoute allowedRoles={[UserRole.ADMIN]} />}>
              <Route path="/admin/users" element={<div>Admin User Management View</div>} />
            </Route>
          </Routes>
        </AuthProvider>
      </MemoryRouter>,
    );

    expect(screen.getByText('Admin User Management View')).toBeDefined();
  });
});
