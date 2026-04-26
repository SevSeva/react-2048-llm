<img src="src/assets/start.png" height="400">
<img src="src/assets/gameOver.png" height="400" width="292">

# Project Scope

I was recently given a challenge to build a 2048-style game. I have played the game a few times long time ago and totally forgot about it - but - I kind of remembered the game dynamics more or less once I saw it again. I had a quick game to refresh my memory.

This small project turned out to be more interesting than I thought. By diving into some research on the game mechanics, it was a pleasant rediscovery of some stastical concepts. You see, the game has a stochastic component, and is not deterministic. Not having previously worked as quant (but a vivid interest to move closer to that area, including AI and data science), and having done mainly business software applications, was interesting to dive into statistical game theory concepts back from my BSc in economics - algo having to implementen some algorithm - certainly exotic for me, as I don't really have to write these from scratch usually - which we'll find out later.

## Language and Tools

For this challenge, any programming language was welcome. JavaScript is my go-to language for prototyping and "playing around", knowing it more in depth than any other. Despite working the last 2 years almost fully backend in Java-Kotlin doing API stuff, a lot of my professional experience was in the front-end world, especially with React, and also Node.js microservices. For the sake of this challenge, we will not deal with TypeScript and add types etc.

The project requirements include a need for this program to be well-structured and maintable. Therefore I will use React to keep it all together and more easily split up and manage functionality and various logic, instead of some gigantic spaghetti code.

To bootstrap the project I will be using ViteJS. Vite is a modern high-performance build tool. I have use the vite create command to bootstrap a React project, with plain JS codebase. It will provide us also a very small and fast server to run the app.

## Game Logic Explained

The game per se is very easy. It is (usually, but can me more) 4x4 grid. So immediately we can see we talking about a matrix here, to be more specific an 4 arrays containing 4 elements each. The game allows the user, by using the keyboard, to go in 4 directions only: up, down, left, right. 
- When a game starts: 2 elements are generated on the board.
- When a user makes a move: all the elements are shifted in that direction. If along the way there is a matching number, it adds up, and ends on the border of that direction given. Finally, if another, not same, element is there - the item stacks adjacent (if cell is empty)
- After every move: a new element is add RANDOMLY on the board in an empty space
- If board is complete but number 2048 not achieved: LOSE
- If number 2048 is achieved: WIN

As far as game logic, we are talking just array manipulation in this matrix. Then check board completition and/or cell with 2048 value for win/lose validation. The game in itself is not very complicated.

There are however 2 bits to take into consideration: First one, the 2 initial cells and the one after each move, are totally random.
The second bit, something that actually I found out after bit of research, is that the 2 random numbers at the beginning and the one after each move, have a 90% probability of being a 2 and 10% probability of being a 4. This is really important to know for what comes next in the requirement of this small app!

## Requirement to provide a game solver - But use an AI model..?

The first day I received this demo project, I spent it doing a bit research into the app. As per above, the logic itself is easy. But then I came across the last requirements for this project: use an offline or online AI model (therefore, assuming LLM) to provide a game solver.

**But is using an LLM really the right thing to do?** 🤔

2048 is a grid problem, not a language problem. LLMs, even frontier ones, play 2048 poorly, because they have to simulate the board in their head one token at a time. I already knew LLMs historically and even currently, are bad with math and calculations. We are talking game theory here, so there is MUCH better and effecient way to this without LLM locally.

Let's stick with LLM for a moment, before we proceed with my thinking: If we try to go online and use a gigantic model (say Claude Opus), it means a huge amount of tokens spent, as in a game like 2048 there are is a huge amount of combinations to compute (board simulations). Let's say then we want to keep this local and run an LLM locally: Even a model like Ollama 7B (which is I believe around 5 GB...) would struggle to suggest the correct moves, often suggesting wrong ones - small hit rate.
If we want to keep things small, use a tiny model say a 135M model, that is much worse: it very often outputs an illegal move, fails to notice and hallucinates tiles.

For the sake of ticking the requirement (if understood correctly, that is using an LLM) - I will be using Transformersjs - which is an amaying library that load models directly in the browser through the use of WebGPU, therefore no hosting no running servers locally. The model will be downloaded the first time the LLM button is clicked and cached by browser.

We will be using the smallest model that I could use find to achieve this: SmolLM2-360M (which is around 270MB, using a smaller model would result in not being able to suggest any moves, from what I tried). Latency of running this on my old Intel i9 and nVidia RTX 2060 is around 2-3 seconds.


## The right approach for the solver: AI algorithms (and why Expectimax)

We found before that 2048 is a stochastic game. That is, there is randomness to it. Because of this we cannot use normal search algorithms, which work for deterministic scenarios where all data is known.

In this case we can use approaches that take this unknown into considerations. One of the most famous choices for this type of problems is Monte Carlo, which is the first thing that came to my mind. 

**Is Monte Carlo the right approach? Not really apparently.**

So Monte Carlo can work great for this type of game. But Monte Carlo throws away a lot of information which it rediscovers through sampling, requires more compute and is the kind of algorithm that improves over time. 

Before I found out a very important information about this game.. the 2 initial cells and 1 empty cell after a move, can have a 90% chance of being a 2 and 10% of being a 4. That means, the distribution is trivial and known.
I never used this algorithm before (given I built purely applications, and not being a data scientist/quant..), but found out about Expectimax. 
Expectimax is a variant of Minimax, they both use heuristics to evaluate board positions. Minimax is used for adversarial games like Tic-Tac-Toe. Difference is, Expectimax introduces "chance" nodes to handle randomness. Difference is compared to Monte Carlo, all nodes are analysed instead of sampling, although at more superficial level in theory.

Now - given we have a know and limited tile distribution (these 2 elements %), and we are not talking about games like Go or Chess where combinations are vastly more, then is actually better to use Expectimax than Monte Carlo. The algorithm uses heuristics to analyse the board and then computes weighted average of these chances across all cases. Given the deterministic nature of this operation, execution is also very fast.


## Running the project

To run the project - open the terminal in the project folder and do these.
Make sure you have NPM and Node.js installed prior.

First install dependencies:
- ```npm install```

Then to run server:
- ```npm run dev```

## Testing

Thanks to the super fast local Vite server, I could simply do manual testing via Chrome Console and use the native hot-reload functionality to iterate quickly.
As the requirements specify only a structure and maintainable codebase, but do not specify to produce a production-ready app, did not indulge into further testing like unit tests.

