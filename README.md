TutorHub

TutorHub is a mobile tutoring application that connects students and tutors, making it easier to find tutoring sessions, manage bookings, monitor learning progress, and communicate with tutors.

Tagline: Learn together. Grow together.

1. Project Overview

TutorHub is designed to provide students and tutors with one platform for managing tutoring activities at USTP Villanueva Campus.

Students can explore available tutoring sessions, book sessions, view their learning activities, monitor their progress, and communicate with tutors.

Tutors can create tutoring sessions, manage their sessions, view their students, check their schedules, and communicate with students.

The application supports two account types: Student and Tutor. Each account type has its own dashboard, navigation, and features.






{

  "cli": {

    "version": ">= 28.5.0",

    "appVersionSource": "remote"

  },

  "build": {

    "development": {

      "developmentClient": true,

      "distribution": "internal"

    },

    "preview": {

      "distribution": "internal",

      "android": {

        "buildType": "apk"

      }

    },

    "production": {

      "autoIncrement": true

    }

  },

  "submit": {

    "production": {}

  }

}



3. Main Features

Student Features

Student account registration and login.

Student dashboard.

Browse available tutoring sessions.

Search and filter available sessions.

View tutoring session details.


2. Screenshots
The following screenshots show the TutorHub application interface and its features for both tutor and student accounts.
Screenshot 1 – Student Login
<img width="1080" height="2340" alt="c75958b0-fd55-4994-8f44-e7b5f9814c3a" src="https://github.com/user-attachments/assets/fcf516e3-9499-405c-b258-72a34628890a" />

Screenshot 2 – Tutor Login
<img width="1080" height="2340" alt="64105512-9988-41c0-a842-807706aaae29" src="https://github.com/user-attachments/assets/cee69492-fac6-47a0-b495-1a3876872159" />

Screenshot 3 – Tutor Dashboard
<img width="1080" height="2340" alt="679c2725-6f15-4ee5-b0c6-fdd2de1b835b" src="https://github.com/user-attachments/assets/4144ee7a-1e3b-4cb3-9575-b42e0092207b" />

Screenshot 4 – My Tutoring Sessions
<img width="1080" height="2340" alt="0e536de0-6fc3-4c44-a071-84153e936183" src="https://github.com/user-attachments/assets/0b3c8c92-173c-4ff3-9ec2-5f5c32c9c17a" />

Screenshot 5 – My Students
<img width="1080" height="2340" alt="047be86a-1bba-4969-96ad-3fd83e7aa13d" src="https://github.com/user-attachments/assets/cda5504a-f0d7-46a8-a6f9-70bbaf32794b" />

Screenshot 6 – Tutor Messages
<img width="1080" height="2340" alt="6055146b-150f-4133-b7f8-166bac4bba85" src="https://github.com/user-attachments/assets/946b5b33-20e9-4877-bd51-fff0ae7c5d18" />

Screenshot 7 – Create Tutoring Session
<img width="1080" height="2340" alt="b91ab1fb-925c-42f8-b345-7852c88984df" src="https://github.com/user-attachments/assets/de9d50ad-bd9b-43dc-9921-bb05f5256362" />

Screenshot 8 – Tutor Profile
<img width="1080" height="2340" alt="bab9c578-0181-406d-afcc-11f79715c86a" src="https://github.com/user-attachments/assets/aeedd8f1-f516-4198-b4b1-0fe32b026e52" />

Screenshot 9 – Student Dashboard
<img width="1080" height="2340" alt="270cb081-758f-4e06-a6ca-1b2557fa16d3" src="https://github.com/user-attachments/assets/139676cd-47d8-4a9e-875d-5e288bae48d4" />

Screenshot 10 – Available Tutoring Sessions
<img width="1080" height="2340" alt="14e89a04-8989-40cf-9041-583b68f184ec" src="https://github.com/user-attachments/assets/713274a1-7a69-4610-b57c-4dce585869f8" />

Screenshot 11 – My Progress
<img width="1080" height="2340" alt="f3d5c356-efbd-4339-84cf-bc415dc25c98" src="https://github.com/user-attachments/assets/129c226f-dcee-45bc-b908-3362bc1c62a2" />

Screenshot 12 – Student Messages
<img width="1080" height="2340" alt="047be86a-1bba-4969-96ad-3fd83e7aa13d" src="https://github.com/user-attachments/assets/55837e5f-c3e2-49df-b7ef-ab28b4e8fc66" />

Screenshot 13 – Student Profile
<img width="1080" height="2340" alt="67a00c1f-8677-4522-8dc2-c0840770203c" src="https://github.com/user-attachments/assets/eff3f708-5b83-4706-a855-73f9cdecb31a" />

3. Main Features

Student Features

Student account registration and login.

Student dashboard.

Browse available tutoring sessions.

Search and filter available sessions.

View tutoring session details.

Book tutoring sessions.

View upcoming and completed learning sessions.

Monitor learning progress and attendance information.

View messages and communicate with tutors.

View and manage profile information.

Logout.

Tutor Features

Tutor account registration and login.

Tutor dashboard.

Create new tutoring sessions.

Automatically capture the device's current GPS location when creating a session.

Customize tutoring session card colors.

View, edit, and delete created tutoring sessions.

View student information and booking details.

Check tutoring schedules.

Access tutor messages and communicate with students.

View and manage profile information.

Logout.

General Features

Separate account roles for Students and Tutors.

Supabase authentication and database services.

Input validation during login, registration, and session management.

Custom bottom navigation.

Session and tutor selection.

Mobile-friendly interface.

Data fetching and refreshing using TanStack React Query.

4. Technologies Used

Technology

Purpose

React Native

Builds the mobile application interface.

Expo

Provides the development and testing environment.

TypeScript

Provides type checking and organizes the application code.

Supabase

Handles authentication and backend database services.

PostgreSQL

Stores application data through Supabase.

TanStack React Query

Manages server data, caching, and data refreshing.

React Hooks (useState)

Manages local application states and screen selection.

Lucide React Native

Provides icons for the application interface.

Expo Status Bar

Controls the mobile status bar.

React Native SVG

Supports SVG graphics.

Expo Location

Retrieves the device's current GPS location.

5. Navigation Structure

TutorHub uses custom screen-based navigation through React's useState hook in the main App.tsx component.

The application changes the displayed screen using setScreen().

Authentication Screens

Login

Sign Up

Forgot Password

Student Screens

Dashboard

Profile

Available Sessions

Session Details

Book Session

My Learning Sessions

My Progress

Messages

Chat

Tutor Screens

Dashboard

Profile

Create Session

My Tutoring Sessions

Edit Session

My Students

My Schedule

Tutor Messages

Chat

Bottom Navigation

Student Navigation

Tutor Navigation

Home

Home

Sessions

Sessions

Progress

Students

Messages

Messages

Selected Data and Screen Navigation

The application uses local state and component props to pass selected information between screens.

screen identifies the currently displayed screen.

selectedSession stores the selected tutoring session.

selectedTutor stores the selected tutor for the chat screen.

role identifies whether the logged-in account is a Student or Tutor.

The current App.tsx implementation uses custom screen switching rather than React Navigation route parameters.

6. State Management

TutorHub uses React's built-in useState hook and TanStack React Query to manage application states and server data.

Local Component State

React's useState manages temporary application information, such as:

Current screen displayed in the application.

Selected user role (Student or Tutor).

User information displayed in the interface.

Email and password inputs.

Selected tutoring session.

Selected tutor for messaging.

Form inputs and selected filters.

Server State

TanStack React Query manages server data, including fetching, caching, refreshing, and updating information from Supabase.

For example, after a tutor creates a session, the application invalidates the sessions query so that the updated session list can be fetched.

Backend and Authentication State

Supabase handles user authentication and stores persistent application information, including profiles, tutoring sessions, bookings, and messages.

This separation allows the application to manage temporary interface information locally while keeping important application records in the database.

7. Session Conflict Rule

The session conflict rule describes how the application handles overlapping tutoring bookings and session availability.

Actual booking validation rule: [Insert the exact booking conflict rule implemented in the application.]

The final description should match the actual booking validation in the source code.

8. Own Enhancement

TutorHub includes additional enhancements that improve the experience of tutors and students.

Automatic GPS Location Capture

When a tutor creates a tutoring session, the application requests location permission and retrieves the device's current latitude and longitude using Expo Location.

The captured coordinates are saved with the tutoring session in Supabase, reducing the need to enter location coordinates manually.

Customizable Session Colors

Tutors can select a color for their tutoring sessions. The selected color is saved with the session information and displayed on the student side.

These enhancements make session creation more convenient and help users distinguish between available tutoring sessions.

9. Project Setup and Installation

Follow these steps to run TutorHub on your computer.

Requirements

Node.js

npm

Expo

Visual Studio Code or another code editor

Supabase account

Expo Go or an Android emulator

Step 1: Clone the Repository

git clone https://github.com/nicbongolto02/IT313_Bongolto_Nico_TutorHub.git

Step 2: Open the Project Folder

cd IT313_Bongolto_Nico_TutorHub

Step 3: Install Dependencies

npm install

Step 4: Configure Environment Variables

Copy .env.example and create a local .env file.

Add the required Supabase project URL and public client key:

EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

Important: Never upload your actual .env file, passwords, private keys, or secret API keys to GitHub.

Step 5: Start the Application

npx expo start

Scan the QR code using Expo Go or run the application using an available Android emulator.

10. Demo Account

Use dedicated test accounts to demonstrate the application.

Account Type

Email

Password

Student

[Add test student email]

[Add demo password]

Tutor

[Add test tutor email]

[Add demo password]

Create dedicated test accounts for demonstration purposes. Ensure that the provided accounts are active and can access the appropriate dashboards.

11. Testing

The following checklist can be used to test the main features of TutorHub.

Authentication

Student can register an account.

Tutor can register an account.

Student can log in.

Tutor can log in.

Users are directed to the correct dashboard based on their account role.

Users can log out.

Student Features

Students can browse available sessions.

Students can search and filter sessions.

Students can view session details.

Students can book a session.

Students can view their learning sessions.

Students can view their learning progress.

Students can access messages.

Tutor Features

Tutors can create sessions.

Tutors can capture their current GPS location.

Tutors can select session colors.

Tutors can edit and delete sessions.

Tutors can view their students.

Tutors can access messages.

General Features

Users can view and update their profiles.

Session information is saved in Supabase.

Updated session information is reflected in the application.

Automated Tests: The current project package scripts do not include a configured automated test command. The checklist above is for manual application testing.

12. Debugging Story

During development, one challenge was organizing the different screens and account roles in the application.

The application needed to display different features depending on whether the user was logged in as a Student or Tutor.

To address this, the application uses a role state to identify the account type and a screen state to control which screen is displayed.

Another development challenge involved refreshing session data after changes. TanStack React Query was used to invalidate relevant queries so that updated information could be fetched from Supabase.

These solutions helped improve screen navigation and data consistency throughout the application.

13. Preview Build

Expo / EAS Preview Build:

(https://expo.dev/accounts/nicobongolto/projects/TutorHub/builds/d3645044-9511-479b-a993-b34e2e07cac1)

14. GitHub Repository

Repository Name: IT313_Bongolto_Nico_TutorHub

GitHub Link:

https://github.com/nicbongolto02/IT313_Bongolto_Nico_TutorHub

The repository contains the TutorHub project source code and its supporting files.

15. Project Information

Project Name: TutorHub
Course: IT313
Project Type: Mobile Application
Platform: React Native with Expo
Backend: Supabase
Main Account Types: Student and Tutor
Institution: USTP Villanueva Campus

TutorHub — Learn together. Grow together.
