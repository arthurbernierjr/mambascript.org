---
title: The MambaScript story
section: story
description: Why MambaScript exists, told by the person who built it.
---

# The MambaScript story

I have been coding since I was fourteen. The class was at Brooklyn Technical High School, and I will
be honest about why I started paying attention in it. There was a girl in that class who I thought
was the greatest thing since sliced bread. All that and a bag of chips. Bad af. Whatever you want to
say, she was it. She was smart and she always paid attention, so I figured the way to get her
attention was to do well in the class.

The day I started paying attention, everything in that class suddenly made sense. And I realised I
actually liked it.

We learned C++ and Visual Basic. My final project was a game called **Mack Man**. The main character
fights his way through evil cheerleaders to reach the damsel in distress at the end of the level and
save her. The damsel in distress happened to be the girl I liked. Building that game forced me to get
really good at conditional logic, and to understand things about coding the class never taught us,
because a game does not care what chapter you are on. It did not get me a date. It made me
understand things I otherwise would not have, and that turned out to matter more.

From there I became a webmaster, then a freelance web developer, then a software engineer, a tech
lead, a CTO, a coding instructor, and now a Developer Relations Evangelist and Fractional CTO.

## CoffeeScript Redux

In my mid twenties, nowhere near as good as I am now at thirty-nine, I came across **CoffeeScript
Redux** online, Michael Ficarra's project to rebuild the CoffeeScript compiler from scratch. The idea
that someone could build a language from nothing was incredible to me. I wanted to contribute. It was
over my head. I read the code and I did not understand how any of it hung together, and I put it
down.

## Jeff Nelson

In my late twenties I was introduced to **Jeff Nelson**. Jeff built a database, **Concourse DB**,
with its own query language, from scratch. I got to pick his brain, read his code, and learn the way
he thinks about a problem. I grew more as an engineer under that guidance than at any other time in
my life. Watching someone build a database and a language made me want to learn how to make my own
framework first, and then my own language.

With some real understanding in hand I went back to CoffeeScript Redux. It had been scrapped. So I
forked a fork of it, started making changes, dove deep, and kept going until it was no longer a fork
of anything: a language of my own, with my own principles, built on that lineage. That is the
compiler you are reading about. It still carries the Redux shape in places, and I still credit
Michael Ficarra for the ground it stands on.

## In production

I did not build it as a toy. I used it for production code at my venture-backed startup. I used it
for numerous clients. I used it with some of my students. I used it on a project at the space company
I worked at. Every one of those taught the language something: a keyword that read wrong out loud, a
type that should have warned instead of failing, an error message that sent someone down the wrong
path. The 2.0 compiler is what those years left behind.

## KofuScript, then MambaScript

It was going to be called **KofuScript**. Right as I was finishing it, Kobe Bryant died, and I felt
moved to call it **MambaScript**.

The name fit. The language highlights the Python and Ruby way of coding, without the braces and the
semicolons, with indentation that means something, together with the JavaScript of it all. And Kobe
was strict and disciplined yet flexible and adaptable. I wanted the type system to mirror exactly
that: strict when you ask it to be, flexible when you do not, never in your way.

## Who it is for

I kept thinking about my students. Early on, especially when they are new to tech, they always
struggle with syntax. Not with the ideas. With the symbols: where the brace goes, why the semicolon
matters, what `!==` is supposed to say. I wanted someone to be able to read the code and get it after
learning the basics. That is why the words matter, and why the code reads like a sentence:

```mamba
forEvery order in orders when order.total > 100
  present "#{order.customer} gets free shipping"

unless user exists
  panic 'no user is signed in'

blueprint Dog inheritsFrom Animal
  speak: -> "#{@name} says woof"
```

If you can read that, you can read MambaScript. The rest of this site is here to take you from
reading it to building with it.

Arthur Bernier Jr
