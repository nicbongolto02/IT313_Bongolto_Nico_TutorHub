# TutorHub

**TutorHub is a mobile tutoring application that connects students and tutors, making it easier to find tutoring sessions, manage bookings, monitor learning progress, and communicate with tutors.**

**Tagline:** Learn together. Grow together.

---

## 1. Project Overview

TutorHub is designed to provide students and tutors with one platform for managing tutoring activities.

Students can explore available tutoring sessions, book sessions, view their learning activities, monitor their progress, and communicate with tutors.

Tutors can create tutoring sessions, manage their sessions, view their students, check their schedules, and communicate with students.

The application has two account types: **Student** and **Tutor**. Each account type has its own dashboard and features.

## 2. Screenshots

The following screenshots show the main screens and features of TutorHub.

> Before submitting, create a folder named `screenshots` in your project and place your screenshots inside it. Use the filenames shown below.

### Login Screen

![TutorHub Login Screen](screenshots/login.png)

The login screen allows users to sign in using their email address and password. Users can select whether they are logging in as a Student or Tutor.

### Student Dashboard

![Student Dashboard](screenshots/student-dashboard.png)

The student dashboard provides access to available tutoring sessions and the student's learning activities.

### Available Sessions

![Available Sessions](screenshots/available-sessions.png)

Students can browse available tutoring sessions and select a session to view its details.

### My Progress

![My Progress](screenshots/my-progress.png)

Students can access their learning progress through the progress section.

### Messages

![Messages](screenshots/messages.png)

The messaging section allows students to view tutors and open a conversation.

### Tutor Dashboard

![Tutor Dashboard](screenshots/tutor-dashboard.png)

The tutor dashboard provides access to session management and student-related features.

### Tutor Sessions

![Tutor Sessions](screenshots/tutor-sessions.png)

Tutors can access and manage their tutoring sessions.

### My Students

![My Students](screenshots/my-students.png)

Tutors can view their students through the student management section.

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
- Logout securely.

### Tutor Features
- Tutor account registration and login.
- Tutor dashboard.
- Create new tutoring sessions.
- View and manage tutoring sessions.
- View student information.
- Check tutoring schedules.
- Access tutor messages.
- View and manage profile information.
- Logout securely.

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
| TypeScript | Provides type checking and helps organize the code. |
| Supabase | Handles user authentication and backend services. |
| TanStack React Query | Manages server data and refreshes session data. |
| React Hooks (`useState`) | Manages screen selection, user information, and selected items. |
| Lucide React Native | Provides icons for the application. |
| Expo Status Bar | Controls the mobile status bar. |
| React Native Safe Area Context | Provides safe-area support. |
| React Native SVG | Supports SVG graphics. |
| AsyncStorage | Listed as a project dependency for local data storage. |
| React Navigation | Listed as a project dependency; its use in the current `App.tsx` navigation is not confirmed. |
| Expo Location | Listed as a project dependency for location-related functionality. |

---

## 5. Navigation Structure

TutorHub uses custom screen-based navigation through React's `useState` hook.

The application changes the displayed screen using `setScreen()` instead of using a navigation container.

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

The custom bottom navigation contains four main sections:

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

The current implementation does not use React Navigation route parameters.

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

**Complete this section based on the actual booking validation implemented in the project.**

The session conflict rule should explain what happens when a student tries to book a session that overlaps with another booking or when there are no available seats.

Describe the actual validation used by your application here:

[Write the actual session conflict rule implemented in your booking code.]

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

Use a dedicated test account to demonstrate the application.

| Account Type | Email | Password |
|---|---|---|
| Student | [Add test student email] | [Do not publish a real password] |
| Tutor | [Add test tutor email] | [Do not publish a real password] |

Create test accounts specifically for demonstration. Do not include personal account credentials or private information in this public repository.

---

## 11. Testing

The application should be tested to check whether its main features work correctly.

Suggested manual testing checklist:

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

**Automated tests:** Add the actual test commands and testing results here once automated tests have been configured. The current package scripts provided for this documentation do not include a test command.

---

## 12. Debugging Story

During development, one challenge was organizing the different screens and account roles in the application.

The application needed to display different features depending on whether the user was logged in as a Student or Tutor.

To address this, the application uses a `role` state to identify the account type and a `screen` state to control which screen is displayed.

This approach allows the application to switch between screens and display the correct navigation options based on the user's role.

[Add another actual bug you encountered and how you fixed it, if required by your instructor.]

---

## 13. Preview Build

**Expo / EAS Preview Build:**
  
[Paste your actual preview build link here.]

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

**TutorHub — Learn together. Grow together.**
