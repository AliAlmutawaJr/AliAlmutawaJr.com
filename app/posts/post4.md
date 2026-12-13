---
title: "Consistenting of Consistency!"
description: "How consistent are you willing to be?"
color: "#7a5cff"
---


## Introduction

### What are parameters?
According to Wikipedia, a parameter is "[a variable that represents an argument to a function call](https://en.wikipedia.org/wiki/Parameter_(computer_programming))". Emphasis on "variable", because to me, parameters have always felt they should be semantically equivalent to variable declarations.

What I mean by "semantically equivalent" is that this piece of code:
```pie
f = (a, b) => a + b;
f(1, 2);
```
is _literally_ the same thing as doing this:
```pie
{
    a = 1;
    b = 2;
    a + b;
};
```
While it may feel like this is true, most mainstream languages aren't 100% consistent with their parameters and variable declarations.


### How consistent?
Take C++ for example. A declaration may be a [structured binding](https://en.cppreference.com/cpp/language/structured_binding) as so:
```cpp
int array[] = {1, 2, 3};
auto [x, y, z] = array;
```
But a function parameter may not be a structured binding:
```cpp
// doesn't work!
void foo(auto [a, b, c]);
```

### What does Pie do about this?
You're gonna see throughout this blog post that Pie's implementation mentality revolves around 2 principles:

1. Be consistent
1. If the compiler can do it for you, then it shall


## Pie's Parameters
In this section, we're gonna run through every feature specific to parameters inside the Pie programming language:

### The Basics
Here's how to declare a closure (Pie doesn't have functions, only closures) in Pie:
```pie
foo = (a, b) => a + b;
```
Multi-line closures:
```pie
foo = (a, b) => {
    a = a + 1;
    b = b - 1;
    a + b;
};
```
Note that Pie has implicit returns. In fact, there is no "explicit return."

### Partial Application
Pie closures can be partially applied when the number of arguments passed is less than the number of parameters required:
```pie
add = (a, b) => a + b;
increment = add(1);
increment(2);
```
While extremely useful and concise, nothing novel yet.

### Parameter Packs
A function may take an arbitrary number of parameters if it takes a pack:
```pie
foo = (...args) => "whatever";
```
`foo` may take 0 or more arguments.

A parameter pack may appear anywhere in the parameter list:
```pie
foo = (first, second, ...args) => 1;
bar = (...args, last) => 2;
baz = (first, ...args, second2last, last) => 3;
```
The reason for this choice is that the compiler _can_ indeed figure out what arguments need to be part of the pack or not. Following principle 2, if the compiler knows to distribute the arguments properly, then it should! Calling `foo` with one argument partially applies it. Calling it with two arguments invokes it with `args` being the empty pack.


### Eager Parameters
A parameter can refer to a previous parameter in its type and default value:
```pie
foo = (T: Type, b: T) => b;
bar = (a, b = a) => b;
```
More arbitrary expressions can also be used:
```pie
foo = (T: Type, b: union { Int; T; }) => b;
foo = (a, b: typeOf(a) = a + a) => b;
```
C++ allows for a similar thing:
```cpp
void foo(int a, decltype(a) b);
```
but it doesn't allow for arbitrary expressions:
```cpp
// doesn't work
void foo(int a, union { int x; } b);
```

Going back to consistency (principle 1), the equivalent piece of code works:
```cpp
{
    int a;
    union { int x; } b;
    // foo's body
}
```
So why wouldn't the parameter's example work?



### Unpackmeters:
Pie unpackments, which I talk more in-depth about in the [previous blog post](https://www.alialmutawajr.com/blog/post3), are analogous to structured bindings in C++:
```pie
list = {1, 2, 3};
{a, b, c} = list;
```
I call them unpackments because `unpack + assignment`.

To be consistent (principle 1), parameters can also be unpackments, which are called unpackmeters since `unpack + parameters`:
```pie
foo = ({a, b, c}) => c;

list = {1, 2, 3};
foo(list);
```

### Unpackmeter Packs:
Unpackmeters may also be packs:
```pie
foo = (...{a, b, c}) => a;

list1 = {1, 2, 3};
list2 = {4, 5, 6};
list3 = {7, 8, 9};

foo(list1, list2, list3);
```
`a`, `b`, and `c` become packs of each list's elements in its position:\
`a` is a pack of `1`, `4`, `7`\
`b` is a pack of `2`, `5`, `8`\
`c` is a pack of `3`, `6`, `9`



### Positional & Keyword Arguments
By default, any parameter can be passed as a positional or a keyword argument:
```pie
foo = (a, b, c) => a;

foo(c = 1, 2, b = 3);
```
`a` is `2`\
`b` is `3`\
`c` is `1`

Keyword arguments are not required to be at the end of the argument list, because the compiler can figure out what you meant (principle 2). Some other languages, such as Python, force you to have keyword arguments at the end of the arguments list.



### Positional-only & Keyword-only Arguments
Pie has something it calls a "wall" which separates positional-only and keyword-only parameters:
```pie
foo = (a; b) => a;
```
The semicolon (`;`) is the wall. It separates `a` and `b` into 2 zones. The first zone, before the `;` is for the positional-only parameters. The second zone is for the keyword-only parameters.

To call `foo`, you must do as such:
```pie
foo(1, b = 2);
```
Any other combination of positional/keyword arguments wouldn't work.

A more involved example:
```pie
bar = (a, b, c; x, y, z) => a;
```
`a`, `b`, and `c` are all positional-only.\
`x`, `y`, and `z` are all keyword-only.



#### More Complex Cases
Any combination of positional, keyword, or even "either" parameters is possible. An "either" parameter is a parameter that can be passed either by position or by keyword.

To add "either" parameters to a function, just add a second "wall":
```pie
foo = (a, b; p, q; x, y) => a;
```
The first zone includes positional-only parameters. The second zone includes "either" parameters. The last zone includes keyword-only parameters.\
`a` & `b` are positional-only.\
`p` & `q` are either.\
`x` & `y` are keyword-only.


If you want positional-only and "either" parameters, without any keyword parameters, you just leave the last zone empty:
```pie
foo = (a; b;) => a;
```
`a` is positional-only.\
`b` is either.

If you want "either" and keyword-only, you leave the first zone empty:
```pie
bar = (; a; b) => a;
```
`a` is either.\
`b` is keyword-only.

Python does this with `/` for positional-only, `*` for keyword-only, which also doubles as its packs syntax (`*args`). I prefer walls, for reasons I'll save for another post.



### Macros
Pie closures can act as macros if you make one of their parameters an `implicit syntax` parameter:
```pie
foo = (`expr`) => expr();
result = foo(1 + 2);
```
The expression `1 + 2` gets passed to `foo` unevaluated. `foo` then evaluates it by "calling" it.

This is extremely useful in cases where users define their own syntax, including control flow, such as an if statement, which isn't built into Pie:
```pie
mixfix(keyword) if : then : else : =
    (cond: Bool, `thn`, `els`) =>
        __builtin_conditional(cond, thn, els)();
```

Pie gives you extremely powerful metaprogramming capabilities, which deserve their own blog post soon!



## Conclusion
All these features may seem complicated, but I believe they work together really well. They serve their purpose of being consistent, which is what matters to me the most:

```pie
foo = ({a, b}, ...rest; k = a) => a + b + k;

foo({1, 2}, 3, 4, k = 5);
```
being equivalent to:
```pie
{
    {a, b} = {1, 2};
    {...rest} = {3, 4};
    k = 5;
    a + b + k;
};
```

---
If you found this post interesting and want to give Pie a shot, use the online playground at [PieLang.org](https://PieLang.org/playground.html)

