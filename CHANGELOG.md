## 1.18.0 - 2026-12-14

Sync content to v2.4.3 (184 -> 184 prompts). 184 carried, 0 changed, 0 added, 0 retired. v2.4.2 and v2.4.3 reword the Java Chapter 11 and 12 replays so they no longer describe the authors' own data, and add test runs to the self-contained Java replays used by the CLI; no book prompt or response changed.

## 1.17.0 - 2026-12-13

Sync content to v2.4.1 (184 -> 184 prompts). 184 carried, 0 changed, 0 added, 0 retired. v2.4.0 and v2.4.1 reword some explanations and clean up the Java Chapter 11 and 12 replays; no book prompt or response changed.

- Fixed: A Python method the book changes on its own now replaces just that method. Before, Listing 7-11's battery setter (the maximum changed to 110) replaced the whole `robot_pet.py` with the eight-line setter when typed as a prompt to the AI First model or inserted with Find Book Example or the example viewer. Now only the setter changes, and Find Book Example asks **Replace battery() (lines 11–18 of robot_pet.py)?**. A method the file doesn't define, or defines more than once, is inserted at the cursor as before.
- Fixed: When inline chat or the agent applies the AI First model's edit for a prompt the book prints two listings for (Java CB 8-16/8-17, 9-14/9-15, 9-27/9-28), you now get the second listing too. A toast offers **Create EmergencyRoomApp.java** next to your file (inline chat sends no follow-up request, so this is the only place it can appear), and in the chat panel the follow-up reply shows the listing under its file name, as the chat answer already did.
- Changed: The Java project prompts (java-7-01, 8-01 and 9-01) ask for a Maven project, which the AI First model can't create. Its answer now says so and points to a Copilot model such as **Auto** or **Copilot Fusion**, matching the new Note after the first project prompt in Chapter 7.

## 1.16.0 - 2026-12-11

Sync content to v2.3.0 (184 -> 184 prompts). 184 carried, 0 changed, 0 added, 0 retired. The pack marks the second listing of Java CB 8-17, 9-15 and 9-28 as printed, which turns on the fix below.

- Fixed: Prompts that print two listings in the book now give the reader both. Java CB 8-16/8-17 (`Patient` and `EmergencyRoomApp`), 9-14/9-15 (`WeatherEntry` and `WeatherApp`) and 9-27/9-28 (`Player` and `SportsTeamStatsApp`) only delivered the first class, so there was nothing to run. Takes effect with the content release that marks the second listing as printed.
  - The AI First chat model shows the second listing under its file name after the first.
  - Find Book Example says the book also prints the file, and after Insert, Replace, Copy or Open offers **Create EmergencyRoomApp.java** next to your file. An existing file with different code is only replaced after you confirm, as one undoable edit.
  - The example viewer shows the second listing with **Create File** and **Copy** buttons.

## 1.15.0 - 2026-12-09

Sync content to v2.2.0 (184 -> 184 prompts). 181 carried, 1 changed, 2 added, 2 retired.

- Changed: Update the for loop to decrement the lap instead.
- Retired: Please create a new file for a hospital emergency room app and a Patient class with a name (String) and urgency (int, 1 = most urgent, 5 = least urgent). In an EmergencyRoomApp, use a PriorityQueue ordered by urgency and add at least five patients. Process it with poll and display each one.
- Retired: Could you please make the following changes to the FarmersMarketApp streams? 1. getVendorSet should be a list that is sorted alphabetically. 2. getVendorMenu needs to limit to 3 results.
- Added: Create a Patient class with a name (String) and urgency level (int, 1 = most urgent, 5 = least urgent). Create a Java program for an emergency room that adds at least five patients to a PriorityQueue ordered by urgency. Poll and print each.
- Added: Could you please make the following changes to the FarmersMarketApp streams? 1. getVendorSet should be a list that is sorted alphabetically. 2. getVendorMenu should sort by name and limit to 2 results.

## 1.14.0 - 2026-12-09

Sync content to v2.1.1 (183 -> 184 prompts). 182 carried, 1 changed, 1 added, 0 retired.

- Changed: Would you please create a few bad unit tests for a traffic light example?
- Added: Create a Java TrafficLight class that starts on red, cycles from red to green to yellow each time advance is called, and reports whether traffic must stop.

- Fixed: Book code no longer nests or duplicates when the file already holds an earlier version of it. The AI First chat model, Find Book Example and the example viewer's Insert now replace the file instead of inserting at the cursor when:
  - Java: the file declares the class the book code declares, which covers the class that **New Java File** creates (before, the book class landed inside it and did not compile) and every full-class update.
  - Java: the file holds one program the book prints a new version of under a new class name (`IfPrintGameLevel` → `ElsePrintGameLevel`). The file keeps its own class name, so it still compiles.
  - Python: most of the file's code reappears in the book code, as in "Modify this code…" prompts (before, a second copy of the program was added below the first).
- Changed: A Java file's `package` line is kept when the book code replaces it, because Maven projects need it and the books leave it out.
- Changed: Fragments (a line or a method) and code for a different file still go in at the cursor, and a selection is still replaced.
- Changed: Find Book Example says what will happen: "Insert it into hat.py, line 4?", "Replace the code in hat.py with it?" or "Replace the selected lines 1–3 of hat.py with it?". The button says **Insert** or **Replace** to match.

## 1.13.0 - 2026-12-08

Sync content to v2.1.0 (163 -> 183 prompts). 150 carried, 7 changed, 26 added, 6 retired.

- Changed: Please create an intro example with Java class for a cookie with a flavor field and a describe method.
- Changed: Could you write an example to compare my playlist and a friend's playlist sets and find the intersection, union, and difference?
- Changed: In the playlist app, please update songQueue to a Deque and use some Deque methods.
- Changed: Modify the list to include a Portuguese item that would be easy to buy in a grocery store. Use changing, adding, removing, then accessing at the end.
- Changed: Use encapsulation to protect the battery attribute and ensure it doesn't go above 100 or below 0
- Changed: The talents should use the battery. Put this logic in the base class instead of performing a generic trick.
- Changed: Write a unit test for the RobotPet class
- Retired: Create a Java program that uses a Map<String, String> as a glossary. Add the Java terms for List, Set, and Map along with their definitions. Print a specific definition by looking it up, and print all terms alphabetically.
- Retired: Using the Library app from chapter 7, create a new Java file for a book list with the following:
- Retired: Write a short program that counts from 1 to 5
- Retired: Parrot needs 10 seeds to be full.
- Retired: Add a method that checks if the pet has enough energy for a walk with a duration you can set and check the animals to see if they can do a 30 minute walk.
- Retired: Ran 4 tests in 0.000s
- Added: In the current folder, please create a subfolder with a small, intro Maven and Java app that includes JUnit as a dependency and a main class named Library that uses a List<String> to store book titles. Add at least three titles, then print each one on its own line using a for loop.
- Added: Please create a starter Java Book class that stores a string title, a string author, a string genre. Include a constructor, getters, and a toString() method.
- Added: Create a Java program that uses a Map<String, String> as a glossary. Add the Java terms for List, Set, and Map along with their definitions. Print a specific definition by looking it up and print all terms alphabetically.
- Added: Using the Library app from chapter 7, create a new Java file for a book list with the following:
- sort by title, by author, and by genre + title
- compare two String title sets for intersection, union, and difference
- Added: Please create a new file for a hospital emergency room app and a Patient class with a name (String) and urgency (int, 1 = most urgent, 5 = least urgent). In an EmergencyRoomApp, use a PriorityQueue ordered by urgency and add at least five patients. Process it with poll and display each one.
- Added: Using the farmers market products list, write stream pipelines that 1. Build a Map of item name to price, 2. Group items by category, 3. Build a comma-separated string of all organic items, 4. count items per category, 5. partition products by organic or non-organic.
- Added: Write a 5 line program to calculate the number of balls thrown. Take user input for the number of balls the dog retrieved, the number of balls the cat retrieved, and the number of balls that never got retrieved.
- Added: Write a short program that counts from 1 to 5 with Hello
- Added: write a simple while loop program that counts from 1 to 5
- Added: Alex is having a birthday party. Help him to put a shopping list together using a simple Python program with a list.
- Added: Fetch the price of the potion at the end of the program
- Added: First print the output, then use functions to remove spell and add fireball. Finally, print the output again.
- Added: Create a magic academy score card for Sally and two of her classmates with elements and letter ranks using a nested dictionary.
- Added: Create a dictionary from the magic_academy_scorecard that just shows the grades for Air.
- Added: Create a function to help Hammy with three tasks: playing on a wheel, sleeping on straw, and munching on a math worksheet. Then call the function twice.
- Added: Modify this program so Beepo gets the amount and the number of items from each table. Then calculate and print the inventory change along with the cash.
- Added: Write a single Python function that creates and shuffles a standard 52-card deck. Cards should be drawn one at a time, and no card should appear twice.
- Added: Use a lambda function to sort sheep by their fluff level, starting with the fluffiest
- Added: Add a contribution description. Fluffington has contributed the most. Create thank you cards using map and lambda referring to the sheep's contributions.
- Added: Add a method that checks if the pet has enough energy for a walk with a duration (1 minute uses 2 battery) you can set and check the animals to see if they can do a 30 minute walk.
- Added: Write walk and charge methods. Walk should take take a duration and consume 2 times the energy.
- Added: Create a shared talent method for pets and customize for each species and call each animal’s talent method in a loop.
- Added: Add a stage drone that is not a robot pet and can perform a light show talent. Then include it in the talent show.
- Added: Try deleting {self.name} from the performing a trick output
- Added: The maximum battery charge is currently 100; modify it to 110
- Added: Write unit tests for the new speak messages

## 1.12.0 - 2026-11-28

Keeps the extension working as VS Code replaces its Local agent harness with the Copilot harness (the Local harness is removed in February 2027), and adds a way to insert book code that needs no Copilot at all.

- Added: **AI First: Find Book Example…** (`Ctrl+Alt+Shift+B` / `Cmd+Alt+Shift+B`, also in the editor context menu). Paste a book prompt, preview the matched code, then Insert, Copy, or Open in New Editor. Needs no Copilot, sign-in, or network. Insert follows the file's line endings, can be undone, and refuses if the file changed after matching.
- Added: **Insert into Editor** button on each response in the example viewer.
- Added: `aiFirst.trace` setting and an "AI First Programming" output channel. Tracing logs the shape of chat requests (roles, part types, offered tools, tool mode), never prompt text or file contents.
- Fixed: In agent chat, after the AI First model inserts a book example, the next turn no longer answers "Could not extract text from user message." It says the example was inserted (choose Keep or Undo), or that the edit was skipped or failed and how to insert it with Find Book Example. The edit is never repeated.
- Fixed: Code inserted by Find Book Example or the chat model ends its own line, so inserting at the start of a line no longer runs that line into the code, and a file no longer ends without a newline.
- Fixed: Prompts wrapped by the Copilot harness (a leading date, attached-file notes after the prompt) and the Local harness are unwrapped before matching, so they match the book prompt exactly instead of matching inside the wrapper text.
- Changed: The chat model no longer edits untitled files through chat (VS Code forced a Save As and could strand the code in a second untitled tab). It answers with the code and how to insert it with Find Book Example, which is also what the Copilot harness shows, since it offers no edit tool the model supports yet. Empty saved files are still edited, now without first inserting a placeholder line.
- Changed: Inserted code ends its line, and edits replace the whole file text so a selection that appears twice is still unambiguous.
- Changed: A request that requires a tool call but has no editable target fails with a message pointing to Find Book Example. Cancelled requests and closed response streams stop streaming, and a closed stream is logged.
- Changed: The model's tooltip and detail say it returns exact book examples and is not an AI model.
- Changed: README and the Get Started walkthrough lead with Find Book Example. The chat instructions say to choose AI First in each chat (VS Code keeps separate choices per harness, inline chat and Agents window, and new chats can start on Auto or Copilot Fusion), to use **Insert At Cursor** rather than **Apply in Editor** (which merges the code with a Copilot model), to save the file before inline chat, and what to do when the `chat.agentHost.byokModels.enabled` setting hides the model. A GitHub sign-in is no longer described as required, Copilot Business/Enterprise is described as possibly blocked by policy rather than never working, the chat model is no longer described as free of all AI usage (VS Code can still use Copilot models for background tasks), and a compatibility table is added.
- Changed: Syntax highlighting in the example viewer is bundled (Prism 1.30.0) instead of loaded from a CDN, so the viewer works offline. The viewer has a content security policy, and Copy runs through VS Code's clipboard.
- Changed: The Books panel and all commands register before the chat model, so a failure in the language model API can no longer disable them.
- Changed: Minimum VS Code version is now 1.104, where the language model provider API became stable.

## 1.11.0 - 2026-09-12

Sync content to v2.0.0 (164 -> 163 prompts). 163 carried, 0 changed, 0 added, 1 retired.

- Retired: Create a new Maven project for the thermostat testing exercises using Java 17 and JUnit 5.

## 1.10.0 - 2026-09-11

Sync content to v1.9.0 (162 -> 164 prompts). 162 carried, 0 changed, 2 added, 0 retired.

- Added: Create a new Maven project for the thermostat testing exercises using Java 17 and JUnit 5.
- Added: Please use mockito to mock the TemperatureSensor and make code updates accordingly.

## 1.9.0 - 2026-09-09

Sync content to v1.8.0 (160 -> 162 prompts). 160 carried, 0 changed, 2 added, 0 retired.

- Added: We would like to add a text-based trend visualization for each category for the last 3 months. This will help the user see when one category increases or decreases continuously and help them make decisions on whether to adjust. We don't need fancy analysis, just a trend display for each of last 3 months for each category. Since there are several categories, perhaps we can select a few at a time to view, instead of everything in one visualization.
- Added: We want a reallocation feature that allows users to see how a change could impact their budget and goals. A user should be able to specify a category to reduce spending, the amount of the reduction, and a savings goal or obligation to redirect that amount. The projection should show the old and new target in the reduced category, old and new allocation to the goal/obligation, and old with updated goal progress percentage.

## 1.8.0 - 2026-09-02

Sync content to v1.7.0 (155 -> 160 prompts). 153 carried, 1 changed, 6 added, 1 retired.

- Changed: Design a level editor for the savetheduckling game.
- Retired: wouldn't it be cleaner to also have a matching save_level_def in the LevelDef class?
- Added: I want to build a personal finance application that is custom to my needs because others are missing features I'd really like to have. Zero-based budgeting tools assign each dollar a task, but I cannot easily see how much is leftover from income-expenses. They also don't seem to have good ways to divert leftover funds from one category to another. Spreadsheet templates are transaction-heavy and don't feel detailed enough on category spending or high-level analysis. I prefer to understand where money is going, where to move leftovers, and how to adjust (awareness budgeting). The app shouldn't be reactive, though. I want to make informed decisions on where to cut back, refocus/align spending to priorities, and understand my lifestyle.
- Added: I'd like to be able to update or delete categories, transactions, savings goals, and obligations. Could we add that?
- Added: I want to be able to load a CSV of transactions. The file format changes a bit, depending on vendor. Common fields include Date/Transaction Date,Description,Category,Amount/Debit/Credit. Handle errors gracefully.
- Added: Could you create a sample .csv file for us to test loading into the application?
- Added: The application should be able to handle and navigate multiple months that can roll up into a year-to-date, as well. Could we add that to the application?
- Added: I want to be able to prioritize spending categories and have the application analyze actual spending against the prioritized categories to see where they match or are misaligned. There should be two separate lists. The first should be ordered category priorities (number and category name), and the second should be ordered categories by actual spending (number, category name, actual spend amount).

## 1.7.0 - 2026-08-31

Sync content to v1.5.0 (148 -> 155 prompts). 148 carried, 0 changed, 7 added, 0 retired.

- Added: Make a game about a baby duckling who is trying to find its mother using pygame.
- Added: The game currently has no enemies. Add a fox to the game.
- Added: Make two more levels for the game. Each level should get harder with more obstacles and enemies.
- Added: Design a level editor for the savetheduckling game.
- Added: wouldn't it be cleaner to also have a matching save_level_def in the LevelDef class?
- Added: Implement undo/redo for the level editor.
- Added: Create a path finding algorithm for the level editor to test if a level is beatable. Make it animated.

## 1.6.0 - 2026-08-09

Sync content to v1.4.0 (48 -> 148 prompts). 29 carried, 8 changed, 111 added, 11 retired.

- Changed: Write intro code using both a short data type and an int data type.
- Changed: Write a simple Welcome {Name} program in Java that accepts the user's name as input.
- Changed: Change the code to use a do-while loop instead of a while loop.
- Changed: Update the for loop to decrement the lap instead.
- Changed: Write an intro Java pizza order program that offers 3 kinds of pizza, a user chooses which pizza, and the order is displayed back.
- Changed: Write a 12 line program with nested ifs to decide what dessert you should have based on whether it is hot outside and whether you like chocolate.
- Changed: Write a program that says hello three times.
- Changed: Write an 8 line program where you keep feeding the parrot seeds until it is full.
- Retired: Write intro code using a boolean data type without using logic like an if statement.
- Retired: Use a ternary operator to print a game level as novice, intermediate, or expert based on a number variable.
- Retired: Write a program that adds 3 numbers and prints the result
- Retired: Write a program that adds the average weight of an apple and an orange in pounds
- Retired: I have three items in my shopping cart. Use string concatenation to list them.
- Retired: Convert the string "i lOvE pUpPiEs" to uppercase
- Retired: Print the price of a specified item using an f string
- Retired: Print the price of a specified item using string concatenation
- Retired: Write a simple Boolean statement about the weather and print it
- Retired: Ask for a pet's type and name and output it
- Retired: Write a short program that counts from 5 to 1.
- Added: Create an intro Java example for serving 2 cake slices per person using mathematical operators for division and modulus.
- Added: Rewrite this code to use an import statement for Scanner rather than the full package within the code.
- Added: Write intro code using a boolean data type without conditional logic.
- Added: Could you write an intro function example?
- Added: Could you create a relatable intro Java example that shows how the four function modifiers work? Please start from widest access to narrowest access in your examples.
- Added: Write an intro Java program for basic houseplant care with functions using different return types and avoiding parameters.
- Added: Please update the code to one grow plant function that passes sunlight and water in as parameters.
- Added: Write an intro Java program that uses a function to convert Celsius to Fahrenheit for a travel agency application.
- Added: Please update this example to accept user input and do intro error handling with one try catch block.
- Added: Please update this example to also catch a NumberFormatException.
- Added: Please update this example to intro input validation that accepts a value between -273.15 and 100.
- Added: Please update this code to include a finally block.
- Added: Write an intro Java program that uses a function with arguments to make coffee. Add some magic as extra business logic in the function.
- Added: Please update this code to throw a particular error.
- Added: Could we update this to use a fun custom exception?
- Added: Please create a House class with the following properties: address, bedrooms, and bathrooms (double).
- Added: Please create a few sample house objects from the House.java class for Harry Potter's Privet Drive, Sherlock Holmes' Baker Street, and Friends' Bedford Street.
- Added: Please update the House class to include a toString method that returns a string representation of the house object.
- Added: Could you create a domain class for house rooms with name, length, and width fields?
- Added: Please write an intro example to create a few objects using the no-argument constructor of the Room.java domain class.
- Added: Could you update the HouseBuilder class to let builders input house layouts with how many rooms, use, and size? And then print the house info?
- Added: Please create an intro example with Java class for a cookie with a flavor field and a describe method.
- Added: Make a class for a decorated cookie that extends Cookie.java. Add a contructor and a override the describe method.
- Added: Please create a few sample cookie objects from the Cookie and DecoratedCookie classes and call their describe methods.
- Added: Please create example GiftCookie code that extends Cookie and has simple methods for packaging cookies.
- Added: Let's update the CookieBakery application for an intro business app, including use of Cookie, DecoratedCookie, and GiftCookie.
- Added: Create a Java class with a currentTemp variable and a method that returns "Heating", "Cooling", or "Idle" at certain temperatures.
- Added: Please write an intro app that uses the Thermostat class to create an object and print the status.
- Added: Would you create an intro JUnit test for Thermostat.java that checks that status is heating when the temperature is low?
- Added: Please create a Restaurant class with a method to get the spice level for a food that accepts an int for the level. Levels can be 1-5 with 1 mild and 5 spicy. Add unit tests, as well.
- Added: Could you add intro code for a new feature of eco mode to reduce the energy consumption by widening temperature thresholds?
- Added: Please update with an intro JUnit test to check that eco mode allows cooler temperatures before heating.
- Added: Could you please add a void printStatusToDisplay method that prints the thermostat status?
- Added: Could you add a test for the new printStatusToDisplay() method?
- Added: Please modify the printStatusToDisplay method to return a String instead.
- Added: Please write a intro tests for each thermostat status (regular and eco mode).
- Added: Would you please create a few bad unit tests for a traffic light example?
- Added: Could you update the tests and fix them?
- Added: Could we modify this with intro code to read temperature from a sensor?
- Added: Expand our Restaurant example for placing food orders. Orders should only be allowed at 11am or after, and tests should mock the current time.
- Added: Could you add code to display how many books are in the list, to get just the first book by its position, and try to add the same title twice.
- Added: Now could you update the Library to use List<Book> rather than List<String>?
- Added: Could you add examples to show removing an item, seeing if the list contains a certain book, and checking if the list is empty?
- Added: Please add another list to find all Fantasy books from our collection.
- Added: Create a Java PackingList class that uses a List to for String packing items with a duplicate item. Should add an item, remove an item by name, and print the full list with each item numbered without defining methods.
- Added: Could you add Eragon and Fable to the books collection, then create a List<String> genres variable to store the book genres and print the genres?
- Added: Could you update the library to use a Set collection for the genres list?
- Added: Create a Java RSVP class that uses a TreeSet to store rsvp names as Strings. Should add names to list (include duplicate), print the guest count, and print guests in alphabetical order.
- Added: Could you create a Map<String,String> bookAuthors variable to look up an author by book title?
- Added: Could you update the library to use a Map<String, Book> collection for the book authors list?
- Added: Create a Java program that uses a Map<String, String> as a glossary. Add the Java terms for List, Set, and Map along with their definitions. Print a specific definition by looking it up, and print all terms alphabetically.
- Added: Please create a subfolder with a small Maven Java app that includes JUnit as a dependency. Create two Java files: Song.java with fields for title, artist, genre, and energy level, and PlaylistApp.java with a main() method that stores Song objects in a list.
- Added: Sort the playlist by title alphabetically, by descending energy level, and then by artist.
- Added: Please add a code example for the song list as a HashMap (printing results), then as a TreeMap and printed.
- Added: Could you write an example to compare my playlist and a friend's playlist sets and find the intersection, union, and difference?
- Added: Using the Library app from chapter 7, create a new Java file for a book list with the following:
- Added: Please add an example for the playlist as a Queue and use some methods to process it.
- Added: Create a new file for a print queue with four print jobs. Check the queue before processing each job.
- Added: In the playlist app, please update songQueue to a Deque and use some Deque methods.
- Added: Create a Java program that uses an ArrayDeque<String> to simulate browser history. Add five page URLs. Simulate going back by polling from the front, then clear the two oldest entries from the back. Print the remaining history.
- Added: In the playlist app, please add code for the playlist as a PriorityQueue with only string titles. Process it with poll and display each one.
- Added: Please change the playlist app's PriorityQueue to Song objects compared by energyLevel. Process it with poll and display each one.
- Added: Add an example to the playlist app that uses a LinkedList for the playlist. Include how to add and remove a song from within the list.
- Added: Please create a subfolder with a small Maven Java app that includes JUnit as a dependency. Create two Java files: MarketProduct.java with fields for name, vendor, price (double), category, season, and organic (boolean). Also create a FarmersMarketApp.java with a main() method that stores various MarketProduct objects in a list.
- Added: Using the farmers market list, write a stream pipeline that finds all organic summer items, sorts them by price, extracts just their names, and collects the results into a List<String>.
- Added: Add a few more products to the list. Then write stream pipelines that: 1. extract vendors to a set, 2. display one vendor's menu of products and prices, 3. apply 10% discount to Baker's Lane products and collect new prices.
- Added: Please write two more streams that 1. Sum all prices using mapToDouble, and 2. Average price of organic items.
- Added: Create a new file for a weather app and a WeatherEntry class with a date (String), Celsius temperature, and condition. Add ten weather entries across different conditions and temperatures in the app, then write 3 stream pipelines that: 1. Find all rainy days, 2. Convert temperatures from Celsius to Fahrenheit, 3. Find average Celsius temperature for a week.
- Added: Could you please make the following changes to the FarmersMarketApp streams? 1. getVendorSet should be a list that is sorted alphabetically. 2. getVendorMenu needs to limit to 3 results.
- Added: Add a stream example for min and max that filters for a Craft category. Output 3 approaches to optional results (ifPresent, isPresent, orElse).
- Added: Create a new file for a sports team stats app and a Player class with a name (String), position (String, e.g. Forward, Midfielder, Defender, Goalkeeper), and goals scored (int). Add ten player entries across different positions in the app, then write 3 stream pipelines that: 1. Group players by position, 2. Find the top scorer overall, 3. Find the top scorer in each position.
- Added: Please take the getOrganicSummerItemNamesSortedByPrice stream and convert it to run in parallel. Are there any thread safety concerns with the current approach?
- Added: Ask for a pet's type and name, and output it
- Added: Write an eight line program to print attributes of a giraffe using basic data types.
- Added: Write a Python program that adds up the number of feet for a penguin, a panda, and a hippo.
- Added: Modify the program with a yes/no question to ask the user if they would like to use Celsius
- Added: Parrot needs 10 seeds to be full.
- Added: Write a short rocket program that counts from 5 to 1.
- Added: Modify the list to include a Portuguese item that would be easy to buy in a grocery store. Use changing, adding, removing, then accessing at the end.
- Added: Write an 7 line roll call program that goes through a fixed list of students, asks if they are present, and prints the list of absentees.
- Added: Create a program that creates a list of fish types with some duplicates and sorts them alphabetically
- Added: Using only tuples, describe a car with different attributes.
- Added: Write a program that uses tuple unpacking for Sam's winter gear. Unpack his clothes into three categories: a hat, outerwear, and shoes.
- Added: Create a dictionary for a fantasy world item shop containing a sword, a spell, and a potion, along with their price.
- Added: Create a dictionary for student classes at a magic academy. Create lists of classes for Sally and four other students.
- Added: Ask for user input to share cupcakes among llamas. Handle errors accordingly
- Added: Write a function to help Beepo the robot waiter roll up to the correct table and greet. The function should take one argument for the table number. Call the function three times.
- Added: Create a function to help Beepo the robot waiter to deliver food to a table. The function should take two arguments: a food list and table number. Call the function twice.
- Added: Create a function to help Beepo the robot waiter take payment from a numbered table according to the items ordered (everything costs $2). Call the function three times to collect money, put it in the cash register, and print the total.
- Added: Use this generator to play one hand of high card.
- Added: Create a list of goats and use filter to get the calmest ones.
- Added: Use reduce to calculate how many eggs a list of chickens laid in total. Then calculate how many muffins can be made from those eggs (1 egg per 6 muffins)
- Added: Create a robot pet class with the attributes name, battery, and mood. Then create three pets and print their attributes.
- Added: Add a method that checks if the pet has enough energy for a walk with a duration you can set and check the animals to see if they can do a 30 minute walk.
- Added: Use encapsulation to protect the battery attribute and ensure it doesn't go above 100 or below 0
- Added: Test walk and charge methods on Rover
- Added: Add robot pet subclasses for a cat, bird, and dog. Then create one of each type. Finally, call each animal’s method.
- Added: The talents should use the battery. Put this logic in the base class instead of performing a generic trick.
- Added: Create a RobotPetShelter class that stores robot pet objects in a list that is encapsulated. Add methods to add a pet, show all pets, and find a pet by name. Then create some pets.
- Added: Create a RobotPet class and a method that checks if the pet has enough battery to go on a walk.
- Added: Add two unit tests using assert to check if the pets can walk
- Added: Create a RobotPet class and a talent method
- Added: Write a unit test for the RobotPet class
- Added: Ran 4 tests in 0.000s
- Added: Create a battery for the robot pet and protect it so it does not go below 0 or above 100
- Added: Write a unit test to test the charge method
- Added: Create robot pet subclasses for a cat, bird, and dog.
- Added: Create unit tests for the battery and robot pet subclasses
- Added: RobotPets should say something different based on their type, battery, and mood.
- Added: Write unit tests to cover the new speak method
- Added: Expand the speak function to handle more cases

# Change Log

All notable changes to the "AI First Programming" extension will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.5.0] - 2026-08-08

### Changed
- Book content and prompt matching now come from the shared [`@aifirst/content`](https://github.com/aifirstprogramming/aifirstcontent) package instead of a copy inlined in this extension. The `aifirst` CLI already consumes the same package, so a prompt printed in the book resolves to the same code in the terminal and in VS Code — one implementation, two surfaces.
- **No behaviour change is intended.** The shared matcher was originally lifted verbatim from this extension. A golden regression test (`npm run test:unit`) replays 1,480 recorded cases — every authored prompt across every language scope, plus case, whitespace, `<prompt>`-tag and fuzzy variants — against the pre-migration results and requires them to be identical.

### Removed
- The bundled `book_content/` directory. The content repository is now the single source of truth; the books ship via the package's `books/*.json` subpath export.

## [1.4.0] - 2026-05-17

### Changed
- Renamed the language model from "AI First Book Examples" to "AI First Programming" everywhere it appears in the chat picker, walkthrough, and documentation. The model id is now `ai-first-programming` (previously `ai-first-book-examples`).

## [1.3.0] - 2026-05-16

### Added
- Full inline chat (`Ctrl+I` / `Cmd+I`) support — book examples now insert directly into your editor with the native Keep/X diff overlay, the same UX as Copilot's built-in models. Works for both saved files (uses Copilot's `replace_string_in_file` tool against the absolute path) and untitled buffers (inserts a placeholder and addresses the tool call against the `untitled:` URI form).
- Chat panel responses now render as fenced markdown code blocks with native **Insert at Cursor** / **Apply** actions instead of plain conversational text.

### Changed
- Advertised `toolCalling: true` capability so the model surfaces in the Copilot Chat picker (recent Copilot Chat builds filter out models without this).
- Increased `maxInputTokens` to 128000 and `maxOutputTokens` to 4096.
- Prompt matcher now strips the `<prompt>...</prompt>` wrapper Copilot Chat adds in inline chat, so fuzzy scoring sees the user's actual text.
- For plaintext / untitled buffers, the matcher exhausts Python entries entirely before falling through to Java, so a blank file defaults to Python examples.
- Documentation updated for the eye-icon UI in Manage Language Models (replaces the older checkbox) and for the new inline-chat workflow.

## [1.2.0] - 2025-12-06

### Fixed
- Fixed transparency on the icon

## [1.1.0] - 2025-12-06

### Added
- Added an icon for the plug-in

## [1.0.0] - 2025-12-06

### Added
- Initial release of AI First Programming extension
- Book content browser with hierarchical navigation (Books → Sections → Chapters → Examples)
- Example viewer with syntax highlighting using Prism.js
- Copy functionality for prompts and responses with visual feedback
- AI First Book Examples Language Model Chat Provider
- Language-aware prompt matching (filters by active editor language)
- Support for Python and Java book content
- Getting started walkthrough with 5 steps
- Sidebar tree view for browsing book content
- Webview panel for displaying example details
- Multiple matching strategies (exact, partial, fuzzy matching)
- Zero token cost when using AI First Book Examples model
- Support for both single prompt and multiple prompts per example

