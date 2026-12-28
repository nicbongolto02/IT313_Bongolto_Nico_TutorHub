# TutorHub

**TutorHub is a mobile tutoring application that connects students and tutors, making it easier to find tutoring sessions, manage bookings, monitor learning progress, and communicate with tutors.**

**Tagline:** Learn together. Grow together.

---

## 1. Project Overview

TutorHub is designed to provide students and tutors with one platform for managing tutoring activities.

Students can explore available tutoring sessions, book sessions, view their learning activities, monitor their progress, and communicate with tutors.

Tutors can create tutoring sessions, manage their sessions, view their students, check their schedules, and communicate with students.

The application has two account types: **Student** and **Tutor**. Each account type has its own dashboard and features.

---

## 2. Screenshots

The following screenshots show the TutorHub application interface and its features.

### Screenshot 1

![TutorHub Screenshot 1](screenshots/05295786-9550-479f-911e-d6517bfc3b55.jpg)

### Screenshot 2

![TutorHub Screenshot 2](screenshots/3113d136-43bb-4de1-a63d-9fd57731860b.jpg)

### Screenshot 3

![TutorHub Screenshot 3](screenshots/3984419a-8245-41ac-93f8-28af0a30609.jpg)

### Screenshot 4

![TutorHub Screenshot 4](screenshots/462f2043-9482-455b-a1f6-00bb0b870845.jpg)

### Screenshot 5

![TutorHub Screenshot 5](screenshots/afb62fd2-723a-4c1b-8e30-e7f77dc0e4a7.jpg)

### Screenshot 6

![TutorHub Screenshot 6](screenshots/b2403d08-f0fd-4e2b-96a1-658b8832c6b3.jpg)

### Screenshot 7

![TutorHub Screenshot 7](screenshots/b4611240-87a3-4d0b-9e5a-6b565883c521.jpg)

### Screenshot 8

![TutorHub Screenshot 8](screenshots/ca7de22e-988b-4540-abe1-1e1fee507d1d%20%281%29.jpg)

### Screenshot 9

![TutorHub Screenshot 9](screenshots/ca7de22e-988b-4540-abe1-1e1fee507d1d.jpg)

### Screenshot 10

![TutorHub Screenshot 10](screenshots/e0d1bc21-b789-4e91-8442-d983ba0ec2d9.jpg)

---

## 3. Main Features

### Student Features

- Student account registration and login.
- Student dashboard.
- Browse available tutoring sessions.
- View tutoring session details.
- Book tutoring sessions.
- View booked learning sessions.
- Monitor learning progress.
- View messages and communicate with tutors.
- View and manage profile information.
- Logout.

### Tutor Features

- Tutor account registration and login.
- Tutor dashboard.
- Create new tutoring sessions.
- View and manage tutoring sessions.
- View student information.
- Check tutoring schedules.
- Access tutor messages.
- View and manage profile information.
- Logout.

### General Features

- Separate account roles for Students and Tutors.
- Supabase authentication.
- Input validation during login and registration.
- Custom bottom navigation.
- Session and tutor selection.
- Mobile-friendly interface.

---

## 4. Technologies Used

| Technology | Purpose |
|---|---|
| React Native | Builds the mobile application interface. |
| Expo | Runs and develops the React Native application. |
| TypeScript | Provides type checking and organizes the code. |
| Supabase | Handles user authentication and backend services. |
| TanStack React Query | Manages server data and refreshes session data. |
| React Hooks (`useState`) | Manages screen selection, user information, and selected items. |
| Lucide React Native | Provides icons for the application. |
| Expo Status Bar | Controls the mobile status bar. |
| React Native SVG | Supports SVG graphics. |
| AsyncStorage | Included as a project dependency for local storage. |
| React Navigation | Included as a project dependency. |
| Expo Location | Included as a project dependency for location-related features. |

---

## 5. Navigation Structure

TutorHub uses custom screen-based navigation through React's `useState` hook.

The application changes the displayed screen using `setScreen()`.

### Authentication Screens

- Login
- Sign Up
- Forgot Password

### Student Screens

- Dashboard
- Profile
- Available Sessions
- Session Details
- Book Session
- My Learning Sessions
- My Progress
- Messages
- Chat

### Tutor Screens

- Dashboard
- Profile
- Create Session
- My Tutor Sessions
- My Students
- My Schedule
- Tutor Messages

### Bottom Navigation

| Student Navigation | Tutor Navigation |
|---|---|
| Home | Home |
| Sessions | Sessions |
| Progress | Students |
| Messages | Messages |

### Selected Data

The application uses local state to pass selected information between screens:

- `selectedSession` stores the selected tutoring session.
- `selectedTutor` stores the selected tutor for the chat screen.

The current `App.tsx` implementation uses custom screen switching rather than React Navigation route parameters.

---

## 6. State Management

TutorHub uses React's built-in `useState` hook to manage local application states.

The application uses `useState` to manage:

- Current screen displayed in the application.
- Selected user role (Student or Tutor).
- User name.
- Email and password inputs.
- Selected tutoring session.
- Selected tutor for messaging.

TanStack React Query is also used through `QueryClientProvider` to manage server data and refresh session data when needed.

For example, after a tutor creates a session, the application invalidates the `sessions` query so the session data can be refreshed.

Supabase handles authentication and backend services.

---

## 7. Session Conflict Rule

The session conflict rule describes how the application handles overlapping tutoring bookings and session availability.

**Actual booking validation:** [Describe the booking conflict validation implemented in your project.]

---

## 8. Own Enhancement

One enhancement of TutorHub is its role-based interface for Students and Tutors.

When a user logs in, the application checks the account role and displays the appropriate dashboard and navigation options.

Students are provided with learning-related features, while Tutors are provided with session and student management features.

This makes the application easier to use because each account type can access the features related to its responsibilities.

---

## 9. Project Setup and Installation

Follow these steps to run TutorHub on your computer.

### Requirements

- Node.js
- npm
- Expo
- Visual Studio Code or another code editor
- Supabase account
- Expo Go or an Android emulator

### Step 1: Clone the Repository

```bash
git clone https://github.com/nicbongolto02/IT313_Bongolto_Nico_TutorHub.git
```

### Step 2: Open the Project Folder

```bash
cd IT313_Bongolto_Nico_TutorHub
```

### Step 3: Install Dependencies

```bash
npm install
```

### Step 4: Configure Environment Variables

Copy `.env.example` and create a local `.env` file.

Add the required Supabase project URL and public client key according to your project's configuration.

**Important:** Never upload your actual `.env` file, passwords, private keys, or secret API keys to GitHub.

### Step 5: Start the Application

```bash
npx expo start
```

Scan the QR code using Expo Go or run the application using an available emulator.

---

## 10. Demo Account

Use dedicated test accounts to demonstrate the application.

| Account Type | Email |
|---|---|
| Student | [Add test student email] |
| Tutor | [Add test tutor email] |

Create test accounts specifically for demonstration. Do not publish personal passwords or private account credentials.

---

## 11. Testing

The following checklist can be used to test the main features of TutorHub.

- [ ] Student can register an account.
- [ ] Tutor can register an account.
- [ ] Student can log in.
- [ ] Tutor can log in.
- [ ] Users are directed to the correct dashboard based on their account role.
- [ ] Students can browse available sessions.
- [ ] Students can view session details.
- [ ] Students can book a session.
- [ ] Tutors can create sessions.
- [ ] Tutors can view their students.
- [ ] Users can access their messaging screens.
- [ ] Users can view and update their profiles.
- [ ] Users can log out.

**Automated Tests:** The current package scripts provided do not include a test command. Add the actual test commands and results once automated tests are configured.

---

## 12. Debugging Story

During development, one challenge was organizing the different screens and account roles in the application.

The application needed to display different features depending on whether the user was logged in as a Student or Tutor.

To address this, the application uses a `role` state to identify the account type and a `screen` state to control which screen is displayed.

This approach allows the application to switch between screens and display the correct navigation options based on the user's role.

---

## 13. Preview Build

**Expo / EAS Preview Build:**

[Add your actual preview build link here.]

---

## 14. GitHub Repository

**Repository Name:** `IT313_Bongolto_Nico_TutorHub`

**GitHub Link:**

https://github.com/nicbongolto02/IT313_Bongolto_Nico_TutorHub

The repository contains the TutorHub project source code and its supporting files.

---

## 15. Project Information

**Project Name:** TutorHub  
**Course:** IT313  
**Project Type:** Mobile Application  
**Platform:** React Native with Expo  
**Backend:** Supabase  
**Main Account Types:** Student and Tutor

**TutorHub — Learn together, Grow together in USTP Villanueva Campus.**
