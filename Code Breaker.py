# Code Breaker Game
import random
import time
from collections import Counter
from tabulate import tabulate
import os

# Game Mode
emojis = ["😀","😃","😄","😁","😆","😅","🤣","😂","🙂","🙃","😉","😊","😇","🥰","😍","🤩","😘","😗","😙","😚","😋","😛","😜","🤪","😝","🤑","🤗","🤭","🤫","🤔","🤐","🤨","😐","😑","😶","😏","😒","🙄","😬","😌","😔","😪","🤤","😴","😷","🤒","🤕","🤢","🤮","🤧","🥵","🥶"]


# Difficulty Variables
difficulty_data = [
    ["NO blanks", "YES blanks", "YES blanks", "YES blanks"],
    ["NO duplicates", "NO duplicates", "YES duplicates", "YES duplicates"],
    ["FIXED Feedback", "FIXED Feedback", "FIXED Feedback", "RANDOM Feedback"]
    ]
difficulty_options = [
    "easy",
    "medium",
    "hard",
    "expert"
    ]

# Colors
color_with_symbol_dict = {
    "yellow": "🟡",
    "orange": "🟠",
    "green":  "🟢",
    "blue":   "🔵",
    "purple": "🟣",
    "black":  "⚫",
    "blank":  "  "
    }

playable_colors = ["yellow" , "orange", "green", "blue", "purple", "black", "blank"]
easy_playable_colors = ["yellow" , "orange", "green", "blue", "purple", "black"]
right_spot_right_color = "🔴"
right_color_wrong_spot = "⚪"
wrong_color_wrong_spot = "__"

# Play again
play_again_option = True
play_again_responses = [
    "yes",
    "y",
    "no",
    "n"
    ]

def clear_screen():
    # For Windows
    if os.name == 'nt':
        _ = os.system('cls')
    # For macOS and Linux
    else:
        _ = os.system('clear')

# Call the function to clear the screen
clear_screen()

# Functions    
def display_intro():
    print('''
                          🎯 WELCOME TO CODEBREAKER 🎯

                            - made by Aaron Yalong 
    ''')

def game_mode():
    print('''
---------------------------------- GAME MODE -----------------------------------


          Player vs Computer           |             Player vs Player
    
                 (1)                                        (2)

        ''')
    #time.sleep(2)
    valid_mode = True
    user_game_mode_temp = " "
    while valid_mode:
        user_game_mode = input("Choose Game Mode (Enter 1 or 2) \n----> ")
        user_game_mode = user_game_mode.rstrip()
        user_game_mode = user_game_mode.lstrip()
        user_game_mode = user_game_mode.lower()
        if user_game_mode == "1" or user_game_mode == "one":
            user_game_mode_temp = "first"
            return user_game_mode_temp
            valid_mode = False
        elif user_game_mode == "2" or user_game_mode == "two":
            user_game_mode_temp = "second"
            return user_game_mode_temp
            valid_mode = False
        else:
            print("\n⚠️ INVALID response! Try Again ⚠️\n")
            
         

def display_instructions():
    print('''
-------------------------------- INSTRUCTIONS ----------------------------------


        1. Crack the 4 COLOR CODE in -- 6 -- tries!

        2. Choose Game Mode

        3. Choose Difficulty    
         ''')

def display_difficulty():
    print()
    print("---------------------------------- DIFFICULTY -----------------------------------")
    print()
    print("               👶🏻               🤖              👽                💀")
    print(" " * 7 + tabulate(difficulty_data, headers=["EASY", "MEDIUM", "HARD", "EXPERT"],
                             
          tablefmt="fancy_grid").replace("\n", "\n" + " " * 7))
    print()
    
def display_rules(user_difficulty, game_mode_chosen):

    if(user_difficulty == "easy" and game_mode_chosen == "first"):
            print('''            
-------------------------------- EASY RULES ------------------------------------

        1. You have 6 attempts to guess the computer's secret code.
            
        2. You can only choose the given SIX(6) colors:
        
                               🟡 YELLOW 
                               🟠 ORANGE 
                               🟢 GREEN  
                               🔵 BLUE   
                               🟣 PURPLE 
                               ⚫ BLACK

        3. FIXED feedback colors correlating with each spot:
            
                               🔴   CORRECT color, CORRECT spot
                               ⚪   CORRECT color, WRONG   spot
                               ""   WRONG   color, WRONG   spot
        ''')    
    elif(user_difficulty == "medium" and game_mode_chosen == "first"):

        print('''
                
-------------------------------- MEDIUM RULES ----------------------------------

        1. You have 6 attempts to guess the computer's secret code.
            
        2. You can only choose the given SIX(6) colors or BLANK if necessary:
        
                               🟡 YELLOW 
                               🟠 ORANGE 
                               🟢 GREEN  
                               🔵 BLUE   
                               🟣 PURPLE 
                               ⚫ BLACK
                               "" BLANK -> type "blank"

        3. FIXED feedback colors correlating with each spot:
            
                               🔴   CORRECT color, CORRECT spot
                               ⚪   CORRECT color, WRONG   spot
                               ""   WRONG   color, WRONG   spot
            ''')
        
    elif(user_difficulty == "hard" and game_mode_chosen == "first"):

        print('''
                
--------------------------------- HARD RULES -----------------------------------

        1. You have 6 attempts to guess the computer's secret code.
        
        2. You can only choose the given SIX(6) colors or BLANK if necessary:
        
                               🟡 YELLOW 
                               🟠 ORANGE 
                               🟢 GREEN  
                               🔵 BLUE   
                               🟣 PURPLE 
                               ⚫ BLACK
                               "" BLANK -> type "blank"

        3. There CAN be DUPLICATES

        4. FIXED feedback colors correlating with each spot:
            
                               🔴   CORRECT color, CORRECT spot
                               ⚪   CORRECT color, WRONG   spot
                               ""   WRONG   color, WRONG   spot
            ''')
    elif (user_difficulty == "expert" and game_mode_chosen == "first"):

        print('''
                
--------------------------------- EXPERT RULES ---------------------------------

        1. You have 6 attempts to guess the computer's secret code.
               
        2. You can only choose the given SIX(6) colors or BLANK if necessary:
        
                               🟡 YELLOW 
                               🟠 ORANGE 
                               🟢 GREEN  
                               🔵 BLUE   
                               🟣 PURPLE 
                               ⚫ BLACK
                               "" BLANK -> type "blank"

        3. There CAN be DUPLICATES

        4. RANDOM feedback colors NOT correlating with each spot:
            
                               🔴   CORRECT color, CORRECT spot
                               ⚪   CORRECT color, WRONG   spot
                               ""   WRONG   color, WRONG   spot
            ''')
        
    elif(user_difficulty == "easy" and game_mode_chosen == "second"):
            print('''            

--------------------------------- EASY RULES ---------------------------------

        1. Player 1 creates a 4-color code.
           Player 2 attempts to crack this code in -- 6 -- tries.
               
        2. Both players can only choose the from SIX(6) colors:
        
                               🟡 YELLOW 
                               🟠 ORANGE 
                               🟢 GREEN  
                               🔵 BLUE   
                               🟣 PURPLE 
                               ⚫ BLACK
        
        3. FIXED feedback colors correlating with each spot:
            
                               🔴   CORRECT color, CORRECT spot
                               ⚪   CORRECT color, WRONG   spot
                               ""   WRONG   color, WRONG   spot
        ''')    
    elif(user_difficulty == "medium" and game_mode_chosen == "second"):

        print('''

------------------------------- MEDIUM RULES ---------------------------------

        1. Player 1 secretly creates a 4-color code.
           Player 2 attempts to crack this code in -- 6 -- tries.
               
        2. Both players can only choose the from SIX(6) colors or BLANK:
        
                               🟡 YELLOW 
                               🟠 ORANGE 
                               🟢 GREEN  
                               🔵 BLUE   
                               🟣 PURPLE 
                               ⚫ BLACK
                               "" BLANK -> type "blank"
                               
        
        3. FIXED feedback colors correlating with each spot:
            
                               🔴   CORRECT color, CORRECT spot
                               ⚪   CORRECT color, WRONG   spot
                               ""   WRONG   color, WRONG   spot
            ''')

    elif(user_difficulty == "hard" and game_mode_chosen == "second"):

        print('''

--------------------------------- HARD RULES ---------------------------------

        1. Player 1 secretly creates a 4-color code.
           Player 2 attempts to crack this code in -- 6 -- tries.
               
        2. Both players can only choose the from SIX(6) colors or BLANK:
        
                               🟡 YELLOW 
                               🟠 ORANGE 
                               🟢 GREEN  
                               🔵 BLUE   
                               🟣 PURPLE 
                               ⚫ BLACK
                               "" BLANK -> type "blank"
                               
        3. There CAN be DUPLICATES
        
        4. FIXED feedback colors correlating with each spot:
            
                               🔴   CORRECT color, CORRECT spot
                               ⚪   CORRECT color, WRONG   spot
                               ""   WRONG   color, WRONG   spot
            ''')
    elif (user_difficulty == "expert" and game_mode_chosen == "second"):

        print('''
                
--------------------------------- EXPERT RULES ---------------------------------

        1. Player 1 secretly creates a 4-color code.
           Player 2 attempts to crack this code in -- 6 -- tries.
               
        2. Both players can only choose the from SIX(6) colors or BLANK:
        
                               🟡 YELLOW 
                               🟠 ORANGE 
                               🟢 GREEN  
                               🔵 BLUE   
                               🟣 PURPLE 
                               ⚫ BLACK
                               "" BLANK -> type "blank"

        3. There CAN be DUPLICATES
        
        4. RANDOM feedback colors NOT correlating with each spot:
            
                               🔴   CORRECT color, CORRECT spot
                               ⚪   CORRECT color, WRONG   spot
                               ""   WRONG   color, WRONG   spot
            ''')        

# User gnereates their Solution
def player_chosen_colors(user_difficulty):
    # Enter 4 color Solution
    if (user_difficulty == "easy"):
        print("---------------------------------- PLAYER 1 ------------------------------------")
        print()
        print("               Create your secret code based on EASY rules!\n")
        temp_e = True
        while temp_e:
            valid_counter = 0
            dup_counter = []
            dup_counter.clear()
            user_solution = input("Type ALL 4 inputs separated by 'spaces' then press ENTER:\n---> ").split()
            
            for s in user_solution:
                s = s.lower()
                if s not in easy_playable_colors:
                    temp_e = True
                elif s in dup_counter:
                    temp_e = True
                else:
                    valid_counter += 1
                    
                dup_counter.append(s)    
            if valid_counter != 4:
                print("\n⚠️ ONE or MORE of your code is INVALID! Try again ⚠️\n")
            else:
                temp_e == False
                break
                            
        for s in user_solution:
            s = s.lower()
            solution.append(s)

                
    elif (user_difficulty == "medium"):
        print("---------------------------------- PLAYER 1 ------------------------------------")
        print()
        print("             Create your secret code based on MEDIUM rules!\n")
        temp_m = True
        while temp_m:
            valid_counter = 0
            dup_counter = []
            dup_counter.clear()
            user_solution = input("Type ALL 4 inputs separated by 'spaces' then press ENTER:\n---> ").split()
            
            for s in user_solution:
                s = s.lower()
                if s not in playable_colors:
                    temp_m = True
                elif s in dup_counter:
                    temp_m = True
                else:
                    valid_counter += 1
                    
                dup_counter.append(s)
                
            if valid_counter != 4:
                print("\n⚠️ ONE or MORE of your code is INVALID! Try again ⚠️\n")
            else:
                temp_m == False
                break
                            
        for s in user_solution:
            s = s.lower()
            solution.append(s)

    elif (user_difficulty == "hard" ):
        print("---------------------------------- PLAYER 1 ------------------------------------")
        print()
        print("              Create your secret code based on HARD rules!\n")
        temp_h = True
        while temp_h:
            valid_counter = 0
            dup_counter = []
            dup_counter.clear()
            user_solution = input("Type ALL 4 inputs separated by 'spaces' then press ENTER:\n---> ").split()
            
            for s in user_solution:
                s = s.lower()
                if s not in playable_colors:
                    temp_h = True
                else:
                    valid_counter += 1
       
            if valid_counter != 4:
                print("\n⚠️ ONE or MORE of your code is INVALID! Try again ⚠️\n")
            else:
                temp_h == False
                break
                            
        for s in user_solution:
            s = s.lower()
            solution.append(s)

    else:
        print("---------------------------------- PLAYER 1 ------------------------------------")
        print()
        print("              Create your secret code based on EXPERT rules!\n")
        temp_ex = True
        while temp_ex:
            valid_counter = 0
            dup_counter = []
            dup_counter.clear()
            user_solution = input("Type ALL 4 inputs separated by 'spaces' then press ENTER:\n---> ").split()
            
            for s in user_solution:
                s = s.lower()
                if s not in playable_colors:
                    temp_ex = True
                else:
                    valid_counter += 1
     
            if valid_counter != 4:
                print("\n⚠️ ONE or MORE of your code is INVALID! Try again ⚠️\n")
            else:
                temp_ex == False
                break
                            
        for s in user_solution:
            s = s.lower()
            solution.append(s)
      
                      
    
# Generate Computer Solution
def random_colors(user_difficulty):
    if (user_difficulty == "easy"):
        easy_removed_colors = []
        for i in range(4):
            random_color = random.choice(easy_playable_colors)
            easy_playable_colors.remove(random_color)
            easy_removed_colors.append(random_color)
            solution.append(random_color)
        easy_playable_colors.extend(easy_removed_colors)
    elif (user_difficulty == "medium"):
        medium_removed_colors = []
        for i in range(4):
            random_color = random.choice(playable_colors)
            playable_colors.remove(random_color)
            medium_removed_colors.append(random_color)
            solution.append(random_color)
        playable_colors.extend(medium_removed_colors)
    elif (user_difficulty == "hard"):
        for i in range(4):
            random_color = random.choice(playable_colors)
            solution.append(random_color)
    else:
        for i in range(4):
            random_color = random.choice(playable_colors)
            solution.append(random_color)
            
    #print("SOLUTION")
    #print(solution)
    #print()


# User guess
def user_guess(playable_colors, easy_playable_colors):
    user_input = True
    while user_input:
        blanks_in_easy = True
        while blanks_in_easy:
            user_colors = input("Type ALL 4 guesses separated by 'spaces' then press ENTER:\n---> ").split()

            # Convert into sets by making copies
            copy_user_colors = user_colors
            copy_user_colors = set(copy_user_colors)

            copy_playable_colors = playable_colors
            copy_playable_colors = set(copy_playable_colors)

            copy_easy_playable_colors = easy_playable_colors
            copy_easy_playable_colors = set(copy_easy_playable_colors)

            # Handles "blanks" in the easy difficulty
            if user_difficulty == "easy" and "blank" in copy_user_colors:
                print("\n⚠️ INVALID response! 'blanks' not in Easy Mode! Try Again ⚠️")
            else:
                blanks_in_easy = False
                
        
        if (((copy_user_colors.issubset(copy_playable_colors)) or (copy_user_colors.issubset(copy_easy_playable_colors))) and (len(user_colors) == 4)):
            for c in user_colors:
                c = c.lower()
                while True:
                    if user_difficulty == "easy":
                        if c not in easy_playable_colors and (c == "blank"):
                            print("\n⚠️ INVALID response! Guess ONLY from given colors. ⚠️\n")
                            print("Try Again:\n")
                            break
                        else:
                            user_color_guess.append(c)
                            user_input = False
                            break
                    else:
                        if c not in playable_colors:
                            print("\n⚠️ INVALID response! Guess ONLY from given colors. ⚠️\n")
                            print("Try Again:\n")
                            break
                        else:
                            user_color_guess.append(c)
                            user_input = False
                            break
        else:
            print()
            print("⚠️ ONE or MORE of your guesses is INVALID! Try again ⚠️")
            user_input = True
        
                

# 4 SEPARATE USER INPUTS 
#    for i in range(4):
#        while True:
#            print("Guess the color in position (" + str(i + 1) + ") below:")
#            c = input("--> ")
#            c = c.lower()
#            if user_difficulty == "easy":
#                if c not in easy_playable_colors:
#                    print("\nINVALID response! Guess ONLY from given colors.\n")
#                    print("Try Again:\n")
#                else:
#                    user_color_guess.append(c)
#                    break
#            else:
#                if c not in playable_colors:
#                    print("\nINVALID response! Guess ONLY from given colors.\n")
#                    print("Try Again:\n")
#                else:
#                    user_color_guess.append(c)
#                    break
        

# Check user guess
def feedback_list():
    counts = Counter(solution)

    # FIXED FEEDBACK
    if (user_difficulty == "easy") or (user_difficulty == "medium") or (user_difficulty == "hard"):
        # Step 1: Check exact matches first
        for i in range(4):
            if solution[i] == user_color_guess[i]:
                feedback.insert(i,right_spot_right_color)
                counts[solution[i]] -= 1 

        # Step 2: Check color matches (wrong spot)
        for i in range(4):
            if solution[i] != user_color_guess[i]:
                guess_color = user_color_guess[i]
                if counts[guess_color] > 0:
                    feedback.insert(i, right_color_wrong_spot)
                    counts[guess_color] -= 1
                else:
                    feedback.insert(i, wrong_color_wrong_spot)

    # RANDOM Feedback
    else:
        # Step 1: Check exact matches first
        for i in range(4):
            if solution[i] == user_color_guess[i]:
                random_index = random.randint(0,len(solution))
                feedback.insert(random_index,right_spot_right_color)
                counts[solution[i]] -= 1 

        # Step 2: Check color matches (wrong spot)
        for i in range(4):
            if solution[i] != user_color_guess[i]:
                guess_color = user_color_guess[i]
                if counts[guess_color] > 0:
                    random_index = random.randint(0,len(solution))
                    feedback.insert(random_index, right_color_wrong_spot)
                    counts[guess_color] -= 1
                else:
                    random_index = random.randint(0,len(solution))
                    feedback.insert(random_index, wrong_color_wrong_spot)        
                
    #print("FEEDBACK")
    #print(feedback)

    return solution,user_color_guess


#def render_history(previous_guesses, previous_feedback, color_with_symbol_dict):
#    # build rows: [Guess #, user guess (symbols), feedback (compact)]
#    rows = []
#    for i, (guess, fback) in enumerate(zip(previous_guesses, previous_feedback), start=1):
#       # map colors → symbols
#        syms = [color_with_symbol_dict.get(c, c) for c in guess]
#        # compact feedback list into string, e.g. ['red',' ','white','white'] → "red ·   · white · white"
#        fb_str = " | ".join(str(x) for x in fback)
#        rows.append([i, " ".join(syms), fb_str])
#
#    print(tabulate(rows, headers=["Guess #", "User Guess", "Feedback"], tablefmt="fancy_grid"))
              
# Main
display_intro()
time.sleep(2)

while play_again_option:

    # Boolean Variables
    game_start = True
    difficulty_not_chosen = True
    play_again_response = True

    # Logic Variables
    solution = []
    previous_guesses = []
    previous_feedback = []
    guesses_left = 6


    # Instructions
    display_instructions()
    time.sleep(2)

    # Game Mode
    game_mode_chosen = game_mode()

    display_difficulty()
    while difficulty_not_chosen:
        user_difficulty = input("Choose difficulty \n----> ")
        user_difficulty = user_difficulty.lower()
        user_difficulty = user_difficulty.rstrip()
        user_difficulty = user_difficulty.lstrip()
        
        if user_difficulty in difficulty_options:
            difficulty_not_chosen = False
        else:
            print("\n⚠️ INVALID response! Try again ⚠️")
        
    display_rules(user_difficulty, game_mode_chosen)
    time.sleep(5)

    if (game_mode_chosen == "first"):
        random_colors(user_difficulty)

    if (game_mode_chosen == "second"):
        player_chosen_colors(user_difficulty)
        for i in range (70):
            print(".")
        display_rules(user_difficulty, game_mode_chosen)

    # Game Start
    while game_start:
        feedback = []
        user_color_guess = []
        if (guesses_left == 6):
            if (game_mode_chosen == "first"):
                print("-----------------------------------  START  -----------------------------------")
                print()
            elif (game_mode_chosen == "second"):
                print("----------------------------  PLAYER 2 START  ---------------------------------")
                print()
            #print("Easy Colors:")
            #print(easy_playable_colors)
            #print()
            #print("Other Colors:")
            #print(playable_colors)
            #print() 
        if (guesses_left < 6) and (solution != user_color_guess):
            print()
            print("❌️ INCORRECT")
            print()
        if (solution != user_color_guess) and (guesses_left > 0):
            print ("⏳ GUESSES LEFT: " + str(guesses_left))
            print ()

            # USER GUESS and Feedback
            user_guess(playable_colors, easy_playable_colors)
            previous_guesses.append(user_color_guess.copy())
            feedback_list()
            previous_feedback.append(feedback.copy())

            # Printing out by combining feedback and user guesses into one line
            print()
            print()
            print("------------------------------------ BOARD ------------------------------------")
            print()
            for i, (guess,f_back) in enumerate(zip(previous_guesses, previous_feedback), start = 1):
                temp_list = []
                for sub_guess in guess:
                    for key in color_with_symbol_dict:
                        value = color_with_symbol_dict[key]
                        if (sub_guess == key):
                            temp_list.append(value)
                print(f"                Guess {i}: {' '.join(temp_list)}   |   Feedback: {' '.join(f_back)}")
            print()
            
            guesses_left -= 1
        
        # Correct Answer
        if (solution == user_color_guess):
            print()
            print("-------------------------------------------------------------------------------")
            print("🎉 🎉 🎉 YOU WIN! You've correctly guessed the computer's Secret Code.🎉 🎉 🎉")
            print("-------------------------------------------------------------------------------")
            print()
            while play_again_response:
                user_play_again = input("PLAY AGAIN? Yes(y) or No(n) \n---> ")
                user_play_again = user_play_again.lower()
                user_play_again = user_play_again.lstrip()
                user_play_again = user_play_again.rstrip()
                if user_play_again in play_again_responses:
                    play_again_response = False
                    game_start = False
                    if user_play_again == "yes" or user_play_again == "y":
                       time.sleep(2) 
                       break
                    else:
                       print()
                       print("Thank you for playing :)")
                       print()
                       play_again_option = False
                else:
                    print("\n⚠️ INVALID response! Try Again ⚠️")          
    
        if (guesses_left <= 0):
            print()
            print("-------------------------------------------------------------------------------")
            print("❌ ❌ ❌ YOU LOSE! You've failed to guess the computer's Secret Code. ❌ ❌ ❌")
            print("-------------------------------------------------------------------------------")
            print()

            # Shows user solution if they fail!
            print("---------------------------------- SOLUTION -----------------------------------")
            temp_list_solution = []
            for part in solution:
                for key in color_with_symbol_dict:
                    value = color_with_symbol_dict[key]
                    if (part == key):
                        temp_list_solution.append(value)
            print(temp_list_solution)
            print()

            while play_again_response:
                user_play_again = input("PLAY AGAIN? Yes(y) or No(n) \n---> ")
                user_play_again = user_play_again.lower()
                user_play_again = user_play_again.rstrip()
                user_play_again = user_play_again.lstrip()
                if user_play_again in play_again_responses:
                    play_again_response = False
                    game_start = False
                    if user_play_again == "yes" or user_play_again == "y":
                       time.sleep(2)
                       break
                    else:
                       print()
                       print("Thank you for playing :)")
                       print()
                       play_again_option = False
                else:
                    print("\n⚠️ INVALID response! Try Again ⚠️")    
                
    
        
