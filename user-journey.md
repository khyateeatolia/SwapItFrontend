# User Journey: Maya's Complete Transaction

## Overview

This document describes the complete user journey of Maya, a student seller, from account creation through a successful transaction with a buyer. The journey demonstrates all major features of the CampusCloset platform.

## Journey Narrative

### 1. Account Creation & Verification

Maya, a sophomore student, discovers CampusCloset through a campus bulletin board. She wants to sell a vintage dress she no longer wears. She visits the platform and is greeted by the clean, modern feed showing active listings from other students. Intrigued, she clicks the "Sign Up" button.

On the Sign Up page, Maya enters her university email address (`maya.student@university.edu`). The system validates her email format and sends a verification token. Maya receives the token via email (or sees it displayed if in development mode) and proceeds to the verification page.

At the verification page, Maya enters her token and chooses a unique username (`mayastyle2024`). The system confirms her verification, creates her account, and automatically logs her in. A welcome message appears, and she's redirected to the main feed.

### 2. Creating Her First Listing

Now logged in, Maya notices a "Create Listing" button in the navigation bar. She clicks it and is presented with a comprehensive listing creation form. She enters:
- **Title:** "Vintage Floral Dress - Size Small"
- **Description:** "Beautiful vintage floral dress in excellent condition. Worn only a few times. Perfect for spring events or parties!"
- **Photos:** She uploads three high-quality photos showing the dress from different angles
- **Tags:** She selects "Dresses" and "Clothing" from the tag options
- **Minimum Asking Price:** $25

After previewing her photos and reviewing all information, Maya clicks "Create Listing". The system confirms success and redirects her to the listing detail page. Her dress now appears in the feed with a green "Active" status badge, showing "Starting at: $25".

### 3. Browsing and Discovering Items

While her listing is live, Maya decides to browse the platform to see what else is available. She navigates back to the feed and notices several interesting items. She uses the filter bar to:
- Select "Clothing" from the tag filter
- Set price range slider to $0-$20 to find affordable items

The feed updates instantly, showing only clothing items within her price range. She spots a winter coat listed for $15 (minimum ask) with no bids yet. The listing card shows a nice photo, tags, and seller information. She clicks on it to view details.

### 4. Bidding on an Item

On the winter coat's detail page, Maya sees:
- Full photo carousel showing the coat from multiple angles
- Detailed description
- Seller profile link
- Current bid status: "Starting at: $15" (no bids yet)
- An empty bid log

Maya decides to place a bid of $20, which is above the minimum ask. She enters the amount in the bid form and clicks "Place Bid". The system validates that her bid meets requirements (above min ask, she's not the seller) and processes it successfully. A success message appears, and the page updates to show her $20 bid as the current highest bid. The bid log table now displays her bid with her username and timestamp.

### 5. Seller Interaction & Bid Acceptance

Meanwhile, the coat's seller (Alex) receives a notification about Maya's bid. Alex logs in and views the listing detail page. Alex sees Maya's $20 bid in the bid log and decides to accept it. Using the "Accept Bid" dropdown, Alex selects Maya's bid and confirms. The system:
- Marks the listing as "Sold" (gray badge appears)
- Updates the listing status in the database
- The bid log shows the accepted bid prominently

### 6. Starting a Conversation

Back on Maya's end, she checks the coat listing again and sees it's now marked as "Sold". Excited, she clicks the "Start Conversation" button on the listing page. The system creates a messaging thread between Maya and Alex, and she's redirected to the messaging view.

### 7. Arranging Pickup via Messaging

In the messaging interface, Maya sees:
- A panel on the left showing her conversation with Alex about the coat
- The main panel showing the message thread with the coat listing context at the top
- A message input field at the bottom

Maya sends her first message: "Hi! I'm excited to pick up the coat. Would tomorrow afternoon work? I can meet you at the campus library."

Alex responds: "Tomorrow works great! How about 3pm at the library entrance?"

Maya confirms: "Perfect! See you at 3pm tomorrow. Thanks!"

They exchange a few more messages to finalize details. The conversation appears in real-time (or on refresh), with Maya's messages aligned right (in purple-bordered bubbles) and Alex's messages on the left (in gray bubbles).

### 8. Completing the Transaction

After the successful pickup meeting, Alex returns to the messaging thread and clicks "Mark Pickup Complete". A confirmation dialog appears, and after confirming, the thread shows a "Complete" badge. Both Maya and Alex now see this badge on their conversation list, indicating successful transaction completion.

### 9. Viewing Transaction History

Maya navigates to her profile page (`/profile/maya_userId`). She sees:
- Her avatar with her username initial
- Her display name and email
- A "Listings" section showing:
  - Her dress listing still marked as "Active" (green badge)
  - A record of her bid on Alex's coat (which appears in her activity)

When she views Alex's profile (`/profile/alex_userId`), she can see Alex's other listings and transaction history, building trust through transparency.

### 10. Platform Engagement

Over time, Maya becomes an active user:
- She receives bids on her dress listing
- She accepts bids and completes more transactions
- She uses the messaging system for all pickup arrangements
- She filters the feed regularly to find items in her budget
- Her profile shows a growing list of successful transactions

## Key Features Demonstrated

1. **Verified Accounts:** Email-based verification ensures authentic student users
2. **Rich Listings:** Multiple photos, tags, and descriptions create engaging listings
3. **Smart Filtering:** Tag and price filters help users find exactly what they want
4. **Bidding System:** Transparent bid logs and clear status updates
5. **Integrated Messaging:** Seamless conversation flow tied to listings
6. **Status Management:** Clear visual indicators (Active/Sold/Withdrawn)
7. **Profile Transparency:** Users can view seller history and listings
8. **Transaction Completion:** Marked pickup ensures transaction closure

## User Experience Highlights

- **Zero Page Refreshes:** All interactions happen seamlessly via Vue's reactivity
- **Clear Visual Feedback:** Status badges, color coding, and success messages
- **Mobile Responsive:** Works smoothly on all device sizes
- **Intuitive Navigation:** Clear breadcrumbs and navigation flow
- **Error Handling:** Helpful error messages guide users through issues

This complete journey demonstrates CampusCloset as a fully functional, user-friendly marketplace that facilitates secure and transparent transactions between verified student users.


