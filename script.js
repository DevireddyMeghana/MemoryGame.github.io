document.addEventListener('DOMContentLoaded', () => {

  /* 🔊 Sounds */
  const flipSound = new Audio('sounds/flip.mp3')
  const matchSound = new Audio('sounds/match.mp3')
  const wrongSound = new Audio('sounds/wrong.mp3')
  const winSound = new Audio('sounds/win.mp3')

  /* 🃏 Cards */
  const cardArray = [
    { name: 'apple', img: 'images/apple.png' },
    { name: 'apple', img: 'images/apple.png' },
    { name: 'banana', img: 'images/banana.jpg' },
    { name: 'banana', img: 'images/banana.jpg' },
    { name: 'orange', img: 'images/orange.png' },
    { name: 'orange', img: 'images/orange.png' },
    { name: 'kiwi', img: 'images/kiwi.png' },
    { name: 'kiwi', img: 'images/kiwi.png' },
    { name: 'watermelon', img: 'images/watermelon.png' },
    { name: 'watermelon', img: 'images/watermelon.png' },
    { name: 'strawberry', img: 'images/strawberry.png' },
    { name: 'strawberry', img: 'images/strawberry.png' },
    { name: 'pineapple', img: 'images/pineapple.png' },
    { name: 'pineapple', img: 'images/pineapple.png' }
  ]

  const grid = document.querySelector('.grid')
  const resultDisplay = document.querySelector('#result')
  const movesDisplay = document.querySelector('#moves')
  const timerDisplay = document.querySelector('#timer')
  const restartBtn = document.querySelector('#restart')
  const levelSelect = document.querySelector('#level')
  const leaderboardEl = document.querySelector('#leaderboard')

  let cardsChosen = []
  let cardsChosenId = []
  let cardsWon = []
  let moves = 0
  let time
  let timerId

  /* ⏱ Level Time */
  function getTime() {
    if (levelSelect.value === 'easy') return 90
    if (levelSelect.value === 'medium') return 60
    return 40
  }

  function startTimer() {
    clearInterval(timerId)
    time = getTime()
    timerDisplay.textContent = time

    timerId = setInterval(() => {
      time--
      timerDisplay.textContent = time

      if (time === 0) {
        clearInterval(timerId)
        alert("⏰ Time's up! Game Over")
        createBoard()
      }
    }, 1000)
  }

  /* 🧱 Create Board */
  function createBoard() {
    grid.innerHTML = ''
    cardsWon = []
    cardsChosen = []
    cardsChosenId = []
    moves = 0

    movesDisplay.textContent = 0
    resultDisplay.textContent = 0

    cardArray.sort(() => 0.5 - Math.random())
    startTimer()

    for (let i = 0; i < cardArray.length; i++) {
      const card = document.createElement('div')
      card.classList.add('card')
      card.setAttribute('data-id', i)

      const front = document.createElement('div')
      front.classList.add('front')
      const img = document.createElement('img')
      img.src = cardArray[i].img
      img.alt = cardArray[i].name
      front.appendChild(img)

      const back = document.createElement('div')
      back.classList.add('back')

      card.appendChild(front)
      card.appendChild(back)
      card.addEventListener('click', flipCard)

      grid.appendChild(card)
    }
  }

  /* 🔄 Flip Card */
  function flipCard() {
    const cardId = this.getAttribute('data-id')
    if (cardsChosenId.includes(cardId)) return
    if (cardsChosen.length === 2) return

    flipSound.play()
    this.classList.add('flipped')

    cardsChosen.push(cardArray[cardId].name)
    cardsChosenId.push(cardId)

    if (cardsChosen.length === 2) {
      setTimeout(checkForMatch, 600)
    }
  }

  /* ✅ Check Match */
  function checkForMatch() {
    const cards = document.querySelectorAll('.card')
    const [firstId, secondId] = cardsChosenId

    moves++
    movesDisplay.textContent = moves

    if (cardsChosen[0] === cardsChosen[1]) {
      matchSound.play()

      cards[firstId].classList.add('matched')
      cards[secondId].classList.add('matched')
      cards[firstId].removeEventListener('click', flipCard)
      cards[secondId].removeEventListener('click', flipCard)

      cardsWon.push(cardsChosen)
      resultDisplay.textContent = cardsWon.length
    } else {
      wrongSound.play()
      cards[firstId].classList.remove('flipped')
      cards[secondId].classList.remove('flipped')
    }

    cardsChosen = []
    cardsChosenId = []

    /* 🏆 WIN */
    if (cardsWon.length === cardArray.length / 2) {
      clearInterval(timerId)
      winSound.play()

      saveScore(moves, time, levelSelect.value)

      setTimeout(() => {
        alert("🎉 You won the game!")
      }, 300)
    }
  }

  /* 🏆 Save Score */
  function saveScore(moves, timeLeft, level) {
    const score = { moves, timeLeft, level }

    let scores = JSON.parse(localStorage.getItem('memoryScores')) || []
    scores.push(score)

    // Best score first
    scores.sort((a, b) => a.moves - b.moves || b.timeLeft - a.timeLeft)

    localStorage.setItem('memoryScores', JSON.stringify(scores))
    renderLeaderboard()
  }

  /* 🥇 Leaderboard (Topper + All) */
  function renderLeaderboard() {
    leaderboardEl.innerHTML = ''
    const scores = JSON.parse(localStorage.getItem('memoryScores')) || []
    if (scores.length === 0) return

    const topper = scores[0]

    // Topper
    const topperLi = document.createElement('li')
    topperLi.innerHTML = `
      🥇 TOPPER <br>
      Moves: ${topper.moves} |
      Time Left: ${topper.timeLeft}s |
      Level: ${topper.level}
    `
    topperLi.style.fontWeight = 'bold'
    topperLi.style.padding = '10px'
    topperLi.style.borderBottom = '2px solid gold'

    leaderboardEl.appendChild(topperLi)

    // All scores
    scores.forEach((s, i) => {
      const li = document.createElement('li')
      li.textContent =
        `#${i + 1} | Moves: ${s.moves} | Time Left: ${s.timeLeft}s | Level: ${s.level}`
      leaderboardEl.appendChild(li)
    })
  }

  restartBtn.addEventListener('click', createBoard)
  levelSelect.addEventListener('change', createBoard)

  renderLeaderboard()
  createBoard()
})
