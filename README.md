# roguelike-scaffold-demo
A basic project to explore phaser and rot.js

**Link to project:** https://basic-roguelike.netlify.app/

This project was started to explore the basic building blocks needed for a roguelike game.

The App is initialised with Vite and built in TypeScript, using Phaser to render the game and rot.js as a toolkit for common roguelike mechanics.

The project started out as a tech demo of roguelike mechanics and ended as a small self-contained and arcadey mini-roguelike.  

# How It's Made:

![Vite](./src/assets/vite.webp)<p>Vite</p>

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white) <p>Typescript</p>

<img src="./src/assets/phaser-logo.webp" alt="Phaser" style="display: inline-block"; width="32"; height:auto;"> <p>Phaser</p> https://phaser.io/phaser4
<img src="./src/assets/github-light.webp" alt="Rot.js" style="display: inline-block"; width="32"; height:auto;" ><p>Rot.js</p> https://github.com/ondras/rot.js/

# Features

- FOV Computation

- Dynamic visibility 

- Move validity checking and processing

- Simple combat mechanics

- Monster generation, and death handling.

- Simple monster AI based on maths

- Text UI with hp/monster/win tracking. 

## Lessons Learned:

Keeping the state and rendering separate was a key finding of this project, many of the bugs I found happened when the two were conflated. 

Helper functions should only be used when trying to cut down on repetition, just because you *can* doesn't mean you *should*

Future projects should consider moving helper functions into their own separate file to keep things cleaner and to facilitate transition between levels without repetition or loss of functionality. 

Typescript only compiles if there are no errors, but some things were caught at compilation that wouldn't normally stop functioning of the game. For example parameters on a callback function, that seemed to never be called (to Typescript at least), stopped compilation, but toggling this in tsconfig.json can solve the problem - but need to be weighed carefully as future bugs could creep in.

The monsterArray and MonsterRects are separate arrays with different functions - but I wanted to be able to permanently remove the monsters if they die which complicated things significantly. Many of the functions in the game "hard-code" monster by its id - which corresponds to its position in the array.

This introduces a limitation and a potential vulnerability and my next refactor/iteration should address this by attempting to unify the types in one array (or object/json file) and to reference monsters only by their id and not their array position. 

## Future Updates

I want to create a more complex and serious roguelike with less of an arcade-like feel with better immersion for the player.

My next project will be more ambitous and will include:

- A multi-level dungeon that can be traversed up and down, which saves each level after its generated.

- Monster diversity with different monsters appearing on different "depths" of the dungeon.

- Useful items (and treasure!) that the player can find

- A inventory and equipment system that affects gameplay.

- Simple character creation, stats and levelling up.

- to hit/to damage RNG rolls with text feedback based on what is happening in the game. 

- Special levels and enemies on fixed levels to break up the game with challenges (vaults like in Nethack/DCSS)

## Footnote and Credits

Rot.js is doing a lot of the heavy lifting here, there is a fantastic interactive manual:

https://ondras.github.io/rot.js/manual/?googsrc=ai-uk#intro

The dungeon building algorithm "Digger" is discussed in depth here and it was interesting to read how it works:

https://roguebasin.com/index.php/Dungeon-Building_Algorithm

The program is scratch built / hands on keys but I used Google/MDN/MistralAI to unblock myself when needed. 

## Available Scripts

### `npm install`

Initialises the project.

### `npm run dev`

Starts it and hosts at http://localhost:5173/

